export function normalizeStreamKey(key: string): string {
  try {
    return decodeURIComponent(key).replace(/ /g, '_');
  } catch {
    // A literal percent in a pasted stream path is not a URI escape.
    return key.replace(/ /g, '_');
  }
}

export const relayUrl = import.meta.env?.VITE_MOQ_RELAY_URL || 'https://moq-relay.cum.army';
