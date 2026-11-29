import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { createVideoDecoder } from '../src/fork/moq/videoDecoder.ts';

function setup() {
  const instances = [];
  const outputs = [];
  const errors = [];
  class Decoder {
    state = 'unconfigured';
    configs = [];
    chunks = [];
    constructor(callbacks) {
      this.callbacks = callbacks;
      instances.push(this);
    }
    configure(config) {
      if (this.configureError) throw this.configureError;
      this.configs.push(config);
      this.state = 'configured';
    }
    decode(chunk) {
      if (this.decodeError) throw this.decodeError;
      this.chunks.push(chunk);
    }
    close() { this.state = 'closed'; }
  }
  const decoder = createVideoDecoder({ output: frame => outputs.push(frame), error: error => errors.push(error) }, Decoder);
  return { decoder, instances, outputs, errors };
}

const config = { codec: 'avc1.42001f', hardwareAcceleration: 'prefer-hardware' };
const delta = { type: 'delta' };
const key = { type: 'key' };

test('healthy decoder receives the original config and chunks', () => {
  const { decoder, instances } = setup();
  decoder.configure(config);
  decoder.decode(delta);
  assert.equal(instances[0].configs[0], config);
  assert.deepEqual(instances[0].chunks, [delta]);
  assert.equal(decoder.state, 'configured');
});

test('async error releases the decoder and retries only at a key frame in software', () => {
  const { decoder, instances, errors } = setup();
  decoder.configure(config);
  const original = instances[0];
  original.callbacks.error(new DOMException('hardware failed', 'EncodingError'));
  assert.equal(original.state, 'closed');
  decoder.decode(delta);
  assert.equal(instances.length, 1);
  decoder.decode(key);
  assert.equal(instances.length, 2);
  assert.deepEqual(instances[1].configs, [{ ...config, hardwareAcceleration: 'prefer-software' }]);
  assert.deepEqual(instances[1].chunks, [key]);
  original.callbacks.error(new DOMException('late'));
  assert.deepEqual(errors, []);
});

test('retry failure is terminal and reported once', () => {
  const { decoder, instances, errors } = setup();
  decoder.configure(config);
  const original = instances[0];
  original.decodeError = new DOMException('hardware failed');
  decoder.decode(delta);
  decoder.decode(key);
  const retry = instances[1];
  const failure = new DOMException('software failed');
  retry.callbacks.error(failure);
  retry.callbacks.error(failure);
  decoder.decode(key);
  assert.equal(decoder.state, 'closed');
  assert.equal(retry.state, 'closed');
  assert.deepEqual(errors, [failure]);
  assert.equal(instances.length, 2);
});

test('configure errors retry and stale outputs are closed after replacement or close', () => {
  const { decoder, instances, outputs } = setup();
  const original = instances[0];
  original.configureError = new DOMException('configure failed');
  decoder.configure(config);
  decoder.decode(key);
  const retry = instances[1];
  const stale = { closed: false, close() { this.closed = true; } };
  const active = { close() { throw new Error('consumer owns this frame'); } };
  original.callbacks.output(stale);
  retry.callbacks.output(active);
  assert.equal(stale.closed, true);
  assert.deepEqual(outputs, [active]);
  decoder.close();
  const late = { closed: false, close() { this.closed = true; } };
  retry.callbacks.output(late);
  assert.equal(late.closed, true);
  assert.equal(retry.state, 'closed');
  assert.equal(decoder.state, 'closed');
});
