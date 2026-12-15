export const minDelay = 100;
export const maxDelay = 2000;
export const profiles = ['auto', 'low', 'balanced', 'resilient', 'custom'] as const;
export type Profile = typeof profiles[number];
export function profileDelay(profile: Profile): number {
  return { auto: 500, low: 250, balanced: 750, resilient: 1500, custom: 500 }[profile];
}

// A connected relay can stop delivering frames without a transport error. Let
// short gaps fill the adaptive buffer before resetting the playback clock.
export class PlaybackHealth {
  private stalledSince?: number;
  private loadingSince?: number;
  private recoverySince?: number;

  sample(now: number, watching: boolean, stalled: boolean, loading: boolean) {
    this.loadingSince = loading ? this.loadingSince ?? now : undefined;
    this.stalledSince = watching && stalled ? this.stalledSince ?? now : undefined;
    // Do not re-subscribe on a brief freeze. Escalate only if resetting
    // the playback clock didn't help or the catalog never arrived.
    this.recoverySince = watching && (stalled || loading) ? this.recoverySince ?? now : undefined;
    const reconnect = this.recoverySince !== undefined && now - this.recoverySince >= 16000;
    if (reconnect) this.recoverySince = now;
    const gap = now - (this.stalledSince ?? now);
    if (gap >= 8000) this.stalledSince = now;
    return {
      buffering: gap >= 1200,
      reset: gap >= 8000 && !reconnect,
      reconnect,
      // A relay that never connects must not strand a live WebRTC stream.
      timedOut: this.loadingSince !== undefined && now - this.loadingSince >= 5000,
    };
  }
}

/** Health clocks are local monotonic milliseconds, not media timestamps. */
export class Adaptation {
  delay: number;
  profile: Profile;
  private activeSince: number | undefined;
  private stableSince: number | undefined;
  private lastRise = -Infinity;
  private lastFall = -Infinity;

  constructor(profile: Profile = 'auto', customDelay = 500) {
    this.profile = profile;
    this.delay = profile === 'custom' ? Math.max(minDelay, Math.min(maxDelay, customDelay)) : profileDelay(profile);
  }

  resetHealth(): void {
    this.activeSince = undefined;
    this.stableSince = undefined;
    this.lastRise = -Infinity;
    this.lastFall = -Infinity;
  }

  sample(now: number, active: boolean, stalled: boolean): number {
    if (!active) {
      this.resetHealth();
      return this.delay;
    }
    this.activeSince ??= now;
    if (now - this.activeSince < 3000 || this.profile !== 'auto') return this.delay;
    if (stalled) {
      this.stableSince = undefined;
      if (now - this.lastRise >= 2000) {
        this.delay = Math.min(maxDelay, this.delay + 250);
        this.lastRise = now;
      }
    } else {
      this.stableSince ??= now;
      if (now - this.stableSince >= 30000 && now - this.lastFall >= 10000) {
        this.delay = Math.max(300, this.delay - 100);
        this.lastFall = now;
      }
    }
    return this.delay;
  }
}
