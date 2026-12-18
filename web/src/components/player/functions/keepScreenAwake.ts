// Canvas playback doesn't get the browser's automatic video wake lock.
export function keepScreenAwake() {
  if (!navigator.wakeLock) return;

  let request: Promise<WakeLockSentinel | undefined> | undefined;
  function release() {
    // Playback can stop before the browser grants the lock.
    void request?.then(lock => lock?.release());
    request = undefined;
  }
  function update() {
    if (document.hidden) return release();
    // Power saving or permissions policy can deny the request.
    request ??= navigator.wakeLock.request('screen').catch(() => undefined);
  }

  document.addEventListener('visibilitychange', update);
  update();
  return () => {
    document.removeEventListener('visibilitychange', update);
    release();
  };
}
