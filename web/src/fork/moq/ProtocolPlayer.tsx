import { useCallback, useContext, useReducer } from 'react';
import { LocaleContext } from '../../providers/LocaleProvider';
import Player, { type PlayerProps } from '../../components/player/Player';
import { readPreference, savePreference } from './preference';
import { otherProtocol, selectLiveProtocol, type Selection } from './selection';
import { useMoqProbe } from './useMoqProbe';
import MoqPlayer from './MoqPlayer';

export default function ProtocolPlayer(props: PlayerProps) {
  const { locale } = useContext(LocaleContext);
  const { streamKey } = props;
  const [{ protocol, otherLive }, dispatch] = useReducer(selectLiveProtocol, streamKey, (key): Selection => ({
    protocol: readPreference(key, 'VideoDecoder' in window ? 'moq' : 'webrtc'),
  }));
  const reportActiveLive = useCallback((live: boolean | undefined) => dispatch({ type: 'active', protocol, live }), [protocol]);
  const reportOtherLive = useCallback((live: boolean) => dispatch({ type: 'other', protocol, live }), [protocol]);
  useMoqProbe(streamKey, protocol === 'webrtc', reportOtherLive);
  const switchLabel = `${locale.player.switch_to} ${protocol === 'webrtc' ? 'MoQ' : 'WebRTC'}${otherLive ? ' (live)' : ''}`;
  const switchProtocol = () => {
    const next = otherProtocol(protocol);
    savePreference(streamKey, next);
    dispatch({ type: 'select', protocol: next });
  };
  const shared = { ...props, onLiveChange: reportActiveLive, switchLabel, switchProtocol, otherLive };
  return protocol === 'webrtc' ? <Player {...shared} /> : <MoqPlayer {...shared} onWebrtcLiveChange={reportOtherLive} />;
}
