import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { setImmediate } from 'node:timers/promises';
import { keepScreenAwake } from '../src/components/player/functions/keepScreenAwake.ts';

test('visible playback reacquires the screen lock and releases late grants after stopping', async t => {
  const page = new EventTarget();
  function hide(hidden) {
    page.hidden = hidden;
    page.dispatchEvent(new Event('visibilitychange'));
  }
  const pending = Promise.withResolvers();
  const release = t.mock.fn();
  const request = t.mock.fn(async () => ({ release }));
  globalThis.document = page;
  navigator.wakeLock = { request };
  t.after(() => {
    delete globalThis.document;
    delete navigator.wakeLock;
  });

  hide(true);
  const stop = keepScreenAwake();
  assert.equal(request.mock.callCount(), 0);
  hide(false);
  assert.deepEqual(request.mock.calls[0].arguments, ['screen']);
  hide(true);
  await setImmediate();
  assert.equal(release.mock.callCount(), 1);

  request.mock.mockImplementationOnce(() => pending.promise);
  hide(false);
  stop();
  pending.resolve({ release });
  await setImmediate();
  assert.equal(release.mock.callCount(), 2);
  hide(true);
  hide(false);
  assert.equal(request.mock.callCount(), 2);
});
