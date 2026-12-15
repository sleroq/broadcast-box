import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { maintainPeer } from '../src/components/player/functions/peerReconnect.ts';

class Peer extends EventTarget {
  connectionState = 'new';
  change(state) {
    this.connectionState = state;
    this.dispatchEvent(new Event('connectionstatechange'));
  }
  close() { this.change('closed'); }
}

function mockBrowser(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  Object.assign(globalThis, { window: new EventTarget(), RTCPeerConnection: Peer });
  t.after(() => {
    delete globalThis.window;
    delete globalThis.RTCPeerConnection;
  });
}

test('disconnect grace, online and restart share one cancellable attempt', t => {
  mockBrowser(t);
  const attempts = [];
  const offline = t.mock.fn();
  const stop = maintainPeer(async (peer, signal, restart) => {
    attempts.push({ peer, signal, restart });
  }, offline);
  const first = attempts[0];
  first.peer.change('connected');
  first.peer.change('disconnected');
  t.mock.timers.tick(4000);
  first.peer.change('connected');
  t.mock.timers.tick(20000);
  assert.equal(offline.mock.callCount(), 0);

  first.peer.change('disconnected');
  t.mock.timers.tick(5000);
  assert.equal(first.peer.connectionState, 'closed');
  assert.equal(first.signal.aborted, true);
  window.dispatchEvent(new Event('online'));
  window.dispatchEvent(new Event('online'));
  first.restart();
  t.mock.timers.tick(1000);
  assert.equal(attempts.length, 2);
  assert.equal(offline.mock.callCount(), 1);
  attempts[1].peer.change('connected');
  attempts[1].restart();
  t.mock.timers.tick(500);
  assert.equal(attempts.length, 3);
  stop();
  window.dispatchEvent(new Event('online'));
  t.mock.timers.tick(60000);
  assert.equal(attempts[2].signal.aborted, true);
  assert.equal(attempts.length, 3);
  assert.equal(offline.mock.callCount(), 2);
});

test('startup times out, ignores late rejection and backs off until aborted', async t => {
  mockBrowser(t);
  const controller = new AbortController();
  const pending = Promise.withResolvers();
  const offline = t.mock.fn();
  let attempts = 0;
  maintainPeer(async peer => {
    if (++attempts === 1) return pending.promise;
    if (attempts === 2) throw new Error('WHEP rejected');
    peer.change('failed');
  }, offline, controller.signal);
  t.mock.timers.tick(15000);
  assert.equal(offline.mock.callCount(), 1);
  pending.reject(new Error('late response'));
  for (const delay of [500, 1000, 2000, 4000, 8000, 8000]) {
    const before = attempts;
    t.mock.timers.tick(delay - 1);
    assert.equal(attempts, before);
    t.mock.timers.tick(1);
    await Promise.resolve();
    assert.equal(attempts, before + 1);
    assert.equal(offline.mock.callCount(), attempts);
  }
  controller.abort();
  t.mock.timers.tick(60000);
  assert.equal(attempts, 7);
});
