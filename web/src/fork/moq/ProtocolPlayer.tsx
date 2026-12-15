import { useCallback, useReducer, useRef, type ComponentProps } from 'react';
import { ArrowsRightLeftIcon } from '@heroicons/react/24/outline';
import Player from '../../components/player/Player';
import { normalizeStreamKey } from './config';
import { readPreference, savePreference } from './preference';
import { otherProtocol, selectLiveProtocol, type Selection } from './selection';
import { useMoqProbe } from './useMoqProbe';
import MoqPlayer from './MoqPlayer';
import type { PlayerLayout } from './layout';

export type PlayerProps = Omit<ComponentProps<typeof Player>, 'onLiveChange'>;

type ProtocolPlayerProps = PlayerProps & { onLayoutChange?: (streamKey: string, layout: PlayerLayout | undefined) => void };

export default function ProtocolPlayer(props: ProtocolPlayerProps) {
  const streamKey = normalizeStreamKey(props.streamKey);
  return <StreamPlayer key={streamKey} {...props} normalizedKey={streamKey} />;
}

function StreamPlayer({ normalizedKey, onLayoutChange, ...props }: ProtocolPlayerProps & { normalizedKey: string }) {
  const reportLayout = useCallback((layout: PlayerLayout | undefined) => {
    onLayoutChange?.(props.streamKey, layout);
  }, [onLayoutChange, props.streamKey]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [{ protocol, otherLive }, dispatch] = useReducer(selectLiveProtocol, normalizedKey, (key): Selection => ({ protocol: readPreference(key) }));
  const reportActiveLive = useCallback((live: boolean | undefined) => dispatch({ type: 'active', protocol, live }), [protocol]);
  const reportOtherLive = useCallback((live: boolean) => dispatch({ type: 'other', protocol, live }), [protocol]);
  useMoqProbe(normalizedKey, protocol === 'webrtc', reportOtherLive);
  const switchLabel = `Switch to ${protocol === 'webrtc' ? 'MoQ' : 'WebRTC'}${otherLive ? ' (live)' : ''}`;
  const switchProtocol = () => {
    const next = otherProtocol(protocol);
    savePreference(normalizedKey, next);
    dispatch({ type: 'select', protocol: next });
  };
  function enterFullscreen() {
    void wrapperRef.current?.requestFullscreen();
  }
  return <div ref={wrapperRef} className={`relative w-full ${props.fillContainer ? 'h-full' : ''}`}>
    {protocol === 'webrtc' ? <Player {...props} onLiveChange={reportActiveLive} /> : <MoqPlayer {...props} streamKey={normalizedKey} onLiveChange={reportActiveLive} onWebrtcLiveChange={reportOtherLive} onFullscreen={enterFullscreen} onLayoutChange={reportLayout} />}
    <button
      type="button"
      aria-label={switchLabel}
      title={switchLabel}
      onClick={switchProtocol}
      onDoubleClick={event => event.stopPropagation()}
      className={`player-drag-cancel absolute top-2 left-2 z-70 p-2 rounded-full border cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${protocol === 'moq' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-black/60 border-gray-700 text-gray-200 hover:bg-gray-800'}`}
    >
      <ArrowsRightLeftIcon aria-hidden="true" className="h-5 w-5" />
      {otherLive && <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-gray-950 bg-green-400" />}
    </button>
  </div>;
}
