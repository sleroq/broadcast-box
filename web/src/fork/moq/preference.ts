export type Protocol = 'webrtc' | 'moq';
function storageKey(key: string) { return `broadcast-box.protocol.${key}`; }

export function readPreference(key: string, fallback: Protocol = 'webrtc'): Protocol {
  try {
    const stored = localStorage.getItem(storageKey(key));
    return stored === 'moq' || stored === 'webrtc' ? stored : fallback;
  } catch {
    return fallback;
  }
}

export function savePreference(key: string, protocol: Protocol): void {
  try {
    localStorage.setItem(storageKey(key), protocol);
  } catch {
    // The current selection still works without storage.
  }
}
