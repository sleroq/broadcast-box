import { useContext, useEffect, useState } from 'react';
import { ChartBarIcon, MusicalNoteIcon, Square2StackIcon } from '@heroicons/react/20/solid';
import { LocaleContext } from '../../providers/LocaleProvider';
import type { ChatAdapter } from '../../hooks/useChatSession';
import type { StreamStatus } from '../../providers/StatusProvider';
import type { PlayerLayout } from '../../fork/moq/layout';
import CurrentViewersComponent from './components/CurrentViewersComponent';
import Select from '../shared/Select';
import PlayerFrame from './PlayerFrame';
import { usePeerSession } from './usePeerSession';
import { useSound } from './useSound';

export type ReactionSender = () => void;
export interface PlayerProps {
  streamKey: string;
  cinemaMode: boolean;
  fillContainer?: boolean;
  startMuted?: boolean;
  isChatOpen?: boolean;
  onToggleChat?(): void;
  onChatAdapterChange?(streamKey: string, adapter: ChatAdapter | undefined): void;
  onReactionSenderChange?(streamKey: string, sender: ReactionSender | undefined): void;
  onStreamStatusChange?(streamKey: string, status: StreamStatus): void;
  onLayoutChange?(streamKey: string, layout: PlayerLayout | undefined): void;
  onLiveChange?(live: boolean | undefined): void;
  onCloseStream?(): void;
  switchLabel?: string;
  switchProtocol?(): void;
  otherLive?: boolean;
}

function LayerSelector({ layers, current, endpoint, kind }: {
  layers: string[]; current?: string; endpoint: string; kind: 'Video' | 'Audio';
}) {
  const { locale: { player } } = useContext(LocaleContext);
  if (layers.length < 2) return null;
  const Icon = kind === 'Video' ? ChartBarIcon : MusicalNoteIcon;
  return (
    <Select label={kind === 'Video' ? player.video_layer : player.audio_layer} className="player-button"
      icon={<Icon />} value={current} options={layers.map(layer => ({ value: layer, label: layer }))}
      onChange={encodingId => {
        void fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mediaId: kind === 'Video' ? '1' : '2', encodingId }),
        }).catch(console.error);
      }} />
  );
}

export default function Player(props: PlayerProps) {
  const { streamKey, onStreamStatusChange } = props;
  const { locale } = useContext(LocaleContext);
  const session = usePeerSession(props, true, props.onLiveChange);
  const { videoRef, status, reconnecting } = session;
  const sound = useSound(streamKey, props.startMuted ?? true);
  const [aspectRatio, setAspectRatio] = useState(16 / 9);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const state = reconnecting ? 'Reconnecting' : !status.isOnline ? 'Offline' : ready ? 'Playing' : 'Loading';

  useEffect(() => {
    onStreamStatusChange?.(streamKey, status);
  }, [streamKey, onStreamStatusChange, status]);

  async function play(video: HTMLVideoElement) {
    try {
      await video.play();
    } catch (error) {
      if (videoRef.current !== video || !(error instanceof DOMException) || error.name !== 'NotAllowedError') return;
      video.muted = true;
      sound.setBlocked(true);
      try { await video.play(); } catch { setPaused(true); }
    }
  }

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void play(video);
    else video.pause();
  }

  function changeVolume(value: number) {
    const video = videoRef.current;
    if (!video) return;
    sound.changeVolume(value);
    video.muted = value === 0;
    if (value) video.volume = value / 100;
  }

  return (
    <PlayerFrame {...props} protocol="WebRTC" session={session} state={state} aspectRatio={aspectRatio}
      paused={paused} togglePlayback={togglePlayback} {...sound} changeVolume={changeVolume} retry={session.retry}
      controls={<>
        <span className="flex-1" />
        {status.isOnline && <CurrentViewersComponent currentViewersCount={status.viewers} />}
        <LayerSelector kind="Video" layers={session.videoLayers} current={session.layers?.videoLayerCurrent} endpoint={session.layerEndpoint} />
        <LayerSelector kind="Audio" layers={session.audioLayers} current={session.layers?.audioLayerCurrent} endpoint={session.layerEndpoint} />
        {document.pictureInPictureEnabled && typeof HTMLVideoElement.prototype.requestPictureInPicture === 'function' && (
          <button type="button" className="player-button" disabled={!ready} title={locale.player.picture} aria-label={locale.player.picture}
            onClick={() => document.pictureInPictureElement ? document.exitPictureInPicture() : videoRef.current?.requestPictureInPicture()}>
            <Square2StackIcon />
          </button>
        )}
      </>}>
      <video ref={videoRef} playsInline muted={sound.muted || sound.blocked} className="size-full object-contain"
        onResize={event => {
          const { videoWidth, videoHeight } = event.currentTarget;
          if (videoWidth && videoHeight) setAspectRatio(videoWidth / videoHeight);
        }}
        onLoadStart={() => setReady(false)}
        onLoadedData={event => {
          const video = event.currentTarget;
          video.volume = sound.volume / 100;
          setReady(true);
          if (!paused) void play(video);
        }}
        onPlaying={() => setPaused(false)}
        onPause={event => { if (event.currentTarget.srcObject) setPaused(true); }}
        onEnded={() => setReady(false)} />
    </PlayerFrame>
  );
}
