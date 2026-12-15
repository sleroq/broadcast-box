import { useState } from 'react';

// Keep the preferred level when muted. A browser blocking autoplay isn't a mute choice.
export function useSound(streamKey: string, startMuted: boolean) {
  const key = `broadcast-box.volume.${streamKey}`;
  const [level, setLevel] = useState(() => {
    const stored = Number(localStorage.getItem(key));
    const level = Math.abs(stored) >= 1 && Math.abs(stored) <= 100 ? stored : 50;
    return startMuted ? -Math.abs(level) : level;
  });
  const [blocked, setBlocked] = useState(false);
  const volume = Math.abs(level);
  const muted = level < 0;

  function changeVolume(value: number) {
    const next = value > 0 ? value : -volume;
    setLevel(next);
    setBlocked(false);
    localStorage.setItem(key, String(next));
  }

  return { volume, muted, blocked, setBlocked, changeVolume };
}
