import { useCallback, useEffect, useRef, useState } from 'react';
import { startPeerSession, type CurrentLayersMessage, type PeerConnectionDataChannels } from './functions/peerconnection';
import type { StreamStatus } from '../../providers/StatusProvider';
import type { PlayerProps } from './Player';

export function usePeerSession(props: PlayerProps, receiveMedia: boolean, onLiveChange?: (live: boolean) => void) {
  const { streamKey, onChatAdapterChange, onReactionSenderChange } = props;
  const videoRef = useRef<HTMLVideoElement>(null);
  const layerEndpointRef = useRef('');
  const [status, setStatus] = useState<StreamStatus>({ streamKey, motd: '', viewers: 0, isOnline: false });
  const [reconnecting, setReconnecting] = useState(false);
  const [audioLayers, setAudioLayers] = useState<string[]>([]);
  const [videoLayers, setVideoLayers] = useState<string[]>([]);
  const [layers, setLayers] = useState<CurrentLayersMessage>();
  const [layerEndpoint, setLayerEndpoint] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [channels, setChannels] = useState<PeerConnectionDataChannels>();
  const [reactions, setReactions] = useState<{ id: number; x: number }[]>([]);
  const nextReaction = useRef(0);
  const animate = useCallback(() => {
    const id = ++nextReaction.current;
    setReactions(current => [...current.slice(-7), { id, x: Math.round((Math.random() - 0.5) * 32) }]);
  }, []);

  useEffect(() => startPeerSession({
    streamKey, receiveMedia, videoRef, layerEndpointRef,
    onReconnecting() {
      setReconnecting(true);
      setStatus(current => ({ ...current, isOnline: false }));
      onLiveChange?.(false);
    },
    onAudioLayerChange: setAudioLayers,
    onVideoLayerChange: setVideoLayers,
    onLayerStatus: setLayers,
    onLayerEndpointChange: setLayerEndpoint,
    onStreamStatus(next) {
      setReconnecting(false);
      setStatus(next);
      onLiveChange?.(next.isOnline);
    },
    onDataChannelsChange(next, active) {
      setChannels(current => active ? next : current === next ? undefined : current);
    },
  }), [streamKey, receiveMedia, onLiveChange, attempt]);

  useEffect(() => {
    if (!channels) return;
    onChatAdapterChange?.(streamKey, channels.chatAdapter);
    return () => onChatAdapterChange?.(streamKey, undefined);
  }, [channels, onChatAdapterChange, streamKey]);

  useEffect(() => {
    if (!channels) return;
    const channel = channels.reactionDataChannel;
    function send() {
      if (channel.readyState !== 'open') return;
      try { channel.send(JSON.stringify({ type: 'reaction' })); animate(); }
      catch (error) { console.log('ReactionDataChannel.Send.Error', error); }
    }
    function update() { onReactionSenderChange?.(streamKey, channel.readyState === 'open' ? send : undefined); }
    function message(event: MessageEvent) {
      try { if (JSON.parse(event.data)?.type === 'reaction') animate(); } catch { /* Ignore non-JSON messages. */ }
    }
    channel.addEventListener('open', update);
    channel.addEventListener('close', update);
    channel.addEventListener('error', update);
    channel.addEventListener('message', message);
    update();
    return () => {
      channel.removeEventListener('open', update);
      channel.removeEventListener('close', update);
      channel.removeEventListener('error', update);
      channel.removeEventListener('message', message);
      onReactionSenderChange?.(streamKey, undefined);
    };
  }, [animate, channels, onReactionSenderChange, streamKey]);

  return {
    videoRef, status, reconnecting, layers, audioLayers, videoLayers, layerEndpoint,
    retry: () => setAttempt(n => n + 1),
    reactions, removeReaction: (id: number) => setReactions(current => current.filter(item => item.id !== id)),
  };
}
