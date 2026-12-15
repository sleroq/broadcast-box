import type { Protocol } from './preference';

export type Selection = { protocol: Protocol; activeLive?: boolean; otherLive?: boolean };
type SelectionChange =
  | { type: 'select'; protocol: Protocol }
  | { type: 'active' | 'other'; protocol: Protocol; live: boolean | undefined };

export function otherProtocol(protocol: Protocol): Protocol {
  return protocol === 'webrtc' ? 'moq' : 'webrtc';
}

export function selectLiveProtocol(selection: Selection, change: SelectionChange): Selection {
  if (change.type === 'select') return { protocol: change.protocol };
  // A probe from the unmounted player may report after a switch.
  if (change.protocol !== selection.protocol) return selection;

  const activeLive = change.type === 'active' ? change.live : selection.activeLive;
  const otherLive = change.type === 'other' ? change.live : selection.otherLive;
  if (activeLive === false && otherLive) return { protocol: otherProtocol(selection.protocol) };
  if (activeLive === selection.activeLive && otherLive === selection.otherLive) return selection;
  return { protocol: selection.protocol, activeLive, otherLive };
}
