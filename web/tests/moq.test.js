import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { runnerImport } from 'vite';
import { normalizeStreamKey } from '../src/fork/moq/config.ts';
import { readPreference, savePreference } from '../src/fork/moq/preference.ts';
import { playerHeight } from '../src/fork/moq/layout.ts';
import { Adaptation, PlaybackHealth } from '../src/fork/moq/playback.ts';
import { selectLiveProtocol } from '../src/fork/moq/selection.ts';

test('follow the sole live protocol in either report order, ignoring stale player events', () => {
  const initial = { protocol: 'webrtc' };
  const probe = { type: 'other', protocol: 'webrtc', live: true };
  const ready = selectLiveProtocol(initial, probe);
  assert.equal(ready.protocol, 'webrtc'); // Still waiting for WebRTC status.
  const both = selectLiveProtocol(ready, { type: 'active', protocol: 'webrtc', live: true });
  assert.equal(both.protocol, 'webrtc');
  const switched = selectLiveProtocol(both, { type: 'active', protocol: 'webrtc', live: false });
  assert.deepEqual(switched, { protocol: 'moq' });
  assert.equal(selectLiveProtocol(switched, probe), switched);
  const offline = selectLiveProtocol(switched, { type: 'active', protocol: 'moq', live: false });
  assert.equal(offline.protocol, 'moq');
  assert.deepEqual(selectLiveProtocol(offline, { type: 'other', protocol: 'moq', live: true }), initial);
});

test('a stuck relay yields to a live fallback and media stalls reset only after a sustained gap', () => {
  const health = new PlaybackHealth();
  assert.equal(health.sample(0, false, false, true).timedOut, false);
  assert.equal(health.sample(5000, false, false, true).timedOut, true);
  assert.equal(health.sample(6000, true, true, false).timedOut, false);
  assert.equal(health.sample(7200, true, true, false).buffering, true);
  assert.equal(health.sample(14000, false, true, false).reset, false); // paused or hidden
  assert.equal(health.sample(15000, true, true, false).reset, false);
  assert.equal(health.sample(23000, true, true, false).reset, true);
  assert.equal(health.sample(23250, true, true, false).reset, false);
  assert.equal(health.sample(24000, true, false, false).buffering, false);
  assert.equal(health.sample(25000, true, true, false).reconnect, false);
  assert.equal(health.sample(33000, true, true, false).reset, true);
  assert.equal(health.sample(41000, true, true, false).reconnect, true);
  assert.equal(health.sample(41250, true, true, false).reconnect, false);
});

test('custom latency remains fixed and bounded while named profiles retain defaults', () => {
  assert.deepEqual(['auto', 'low', 'balanced', 'resilient', 'custom'].map(profile => new Adaptation(profile).delay), [500, 250, 750, 1500, 500]);
  assert.equal(new Adaptation('custom', 1).delay, 100);
  assert.equal(new Adaptation('custom', 5000).delay, 2000);
  const custom = new Adaptation('custom', 900);
  custom.sample(0, true, true);
  assert.equal(custom.sample(10000, true, true), 900);
});

test('fixed MoQ delay sets the total buffer even when a track advertises high jitter', async t => {
  const { module: { Sync, Signals } } = await runnerImport('@moq/watch', {
    root: import.meta.dirname,
    resolve: { noExternal: true },
  });
  const sync = new Sync({ delay: new Adaptation('custom', 100).delay });
  t.after(() => sync.close());
  sync.register(new Signals.Signal(1610));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(sync.out.delay.peek(), 100);
});

test('player height preserves WebRTC geometry and includes MoQ controls', () => {
  assert.equal(playerHeight(1600), 900);
  assert.equal(playerHeight(1512, { aspectRatio: 1512 / 982, controlsHeight: 32 }), 982 + 32);
  assert.equal(playerHeight(756, { aspectRatio: 1512 / 982, controlsHeight: 56 }), 491 + 56);
});

test('stream preferences persist independently using normalized keys', () => {
  const values = new Map();
  Object.assign(globalThis, { localStorage: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  } });
  const main = normalizeStreamKey('ma%69n');
  const other = normalizeStreamKey('other%20stream');
  assert.equal(readPreference(main, 'moq'), 'moq');
  assert.equal(normalizeStreamKey('100%'), '100%');
  savePreference(main, 'moq');
  assert.equal(readPreference('main'), 'moq');
  assert.equal(readPreference(other), 'webrtc');
  savePreference(other, 'moq');
  savePreference(main, 'webrtc');
  assert.equal(readPreference(main, 'moq'), 'webrtc');
  assert.equal(readPreference(other), 'moq');
  assert.equal(main, 'main');
  assert.equal(normalizeStreamKey('other.hang'), 'other.hang');
  assert.equal(other, 'other_stream');
  Object.assign(globalThis, { localStorage: { getItem: () => { throw new Error('unavailable'); }, setItem: () => { throw new Error('unavailable'); } } });
  assert.equal(readPreference(main), 'webrtc');
  assert.doesNotThrow(() => savePreference(main, 'moq'));
});
