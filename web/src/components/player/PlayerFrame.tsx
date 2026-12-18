import { useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowPathIcon, ArrowsPointingInIcon, ArrowsPointingOutIcon, ArrowsRightLeftIcon,
  ChatBubbleLeftRightIcon, HeartIcon, PauseIcon, PlayIcon, RectangleGroupIcon,
  SpeakerWaveIcon, SpeakerXMarkIcon, XMarkIcon,
} from '@heroicons/react/20/solid';
import { CinemaModeContext } from '../../providers/CinemaModeProvider';
import { LocaleContext } from '../../providers/LocaleProvider';
import { keepScreenAwake } from './functions/keepScreenAwake';
import type { PlayerProps } from './Player';
import type { usePeerSession } from './usePeerSession';
import { StatusMessageComponent, type PlaybackState } from './components/StatusMessageComponent';

interface FrameProps extends PlayerProps {
  protocol: 'MoQ' | 'WebRTC';
  children: ReactNode;
  controls: ReactNode;
  state: PlaybackState;
  aspectRatio: number;
  paused: boolean;
  muted: boolean;
  blocked: boolean;
  volume: number;
  togglePlayback(): void;
  changeVolume(value: number): void;
  retry(): void;
  session: ReturnType<typeof usePeerSession>;
}

export default function PlayerFrame(props: FrameProps) {
  const { streamKey, protocol, state, aspectRatio, onLayoutChange, cinemaMode, paused, muted, volume,
    blocked, changeVolume, togglePlayback, session, switchProtocol, switchLabel } = props;
  const { locale } = useContext(LocaleContext);
  const t = locale.player;
  const { toggleCinemaMode } = useContext(CinemaModeContext);
  const frame = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [idle, setIdle] = useState(false);
  const slider = useRef<HTMLInputElement>(null);
  const hideTimer = useRef<number>(undefined);
  const clickTimer = useRef<number>(undefined);
  const live = state === 'Playing';
  const overVideo = live || state === 'Buffering';
  const controlSurface = overVideo ? 'bg-black/50 backdrop-blur-md' : 'bg-input';
  const silent = muted || blocked;
  const playbackLabel = paused ? t.play : t.pause;
  const soundLabel = silent ? t.unmute : t.mute;
  const fullscreenLabel = fullscreen ? t.exit_fullscreen : t.fullscreen;
  const overlay = cinemaMode || fullscreen;
  const hidden = idle && live && !paused && !blocked;
  const cinemaLabel = cinemaMode ? locale.player_page.cinema_mode_disable : locale.player_page.cinema_mode_enable;

  useEffect(() => {
    if (overVideo && !paused) return keepScreenAwake();
  }, [overVideo, paused]);

  useEffect(() => {
    onLayoutChange?.(streamKey, { aspectRatio, controlsHeight: cinemaMode ? 0 : 48 });
  }, [streamKey, onLayoutChange, aspectRatio, cinemaMode]);

  useEffect(() => {
    function updateFullscreen() { setFullscreen(document.fullscreenElement === frame.current); }
    function resetIdle() {
      setIdle(false);
      window.clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(() => setIdle(true), 2500);
    }
    const node = frame.current!;
    document.addEventListener('fullscreenchange', updateFullscreen);
    const events = ['pointermove', 'pointerdown', 'focusin', 'keydown'];
    events.forEach(event => node.addEventListener(event, resetIdle));
    resetIdle();
    return () => {
      window.clearTimeout(hideTimer.current);
      window.clearTimeout(clickTimer.current);
      document.removeEventListener('fullscreenchange', updateFullscreen);
      events.forEach(event => node.removeEventListener(event, resetIdle));
    };
  }, [live, paused]);

  useEffect(() => {
    const input = slider.current!;
    function adjust(event: WheelEvent) {
      event.preventDefault();
      changeVolume(Math.max(0, Math.min(100, volume - Math.sign(event.deltaY))));
    }
    input.addEventListener('wheel', adjust, { passive: false });
    return () => input.removeEventListener('wheel', adjust);
  }, [volume, changeVolume]);

  async function toggleFullscreen() {
    if (fullscreen) return document.exitFullscreen().catch(console.error);
    const node = frame.current;
    if (node?.requestFullscreen) return node.requestFullscreen().catch(console.error);
    const video: (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null = session.videoRef.current;
    if (protocol === 'WebRTC' && video?.webkitEnterFullscreen) video.webkitEnterFullscreen();
    else toggleCinemaMode();
  }

  function toggleMute() { changeVolume(silent ? volume : 0); }
  function clickMedia() {
    if (!live || window.matchMedia('(pointer: coarse)').matches) return;
    window.clearTimeout(clickTimer.current);
    clickTimer.current = window.setTimeout(togglePlayback, 250);
  }

  const cinemaButton = switchProtocol && !fullscreen && (
    <button type="button" className="player-button" aria-pressed={cinemaMode} title={cinemaLabel} aria-label={cinemaLabel} onClick={toggleCinemaMode}>
      <RectangleGroupIcon />
    </button>
  );

  return (
    <div ref={frame} role="region" aria-label={`${streamKey} · ${protocol}`} tabIndex={0}
      className={`player-frame @container relative isolate flex w-full flex-col overflow-hidden bg-surface text-foreground ${props.fillContainer ? 'h-full' : ''} ${overlay ? '' : 'rounded-2xl'} ${hidden ? 'player-idle' : ''}`}
      onKeyDown={event => {
        if (event.repeat || event.altKey || event.metaKey || event.ctrlKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLElement && event.target.closest('moq-watch-ui')) return;
        switch (event.key.toLowerCase()) {
          case ' ': if (event.target !== event.currentTarget) return; break;
          case 'k': break;
          case 'm': toggleMute(); return;
          case 'f': void toggleFullscreen(); return;
          default: return;
        }
        event.preventDefault();
        if (live) togglePlayback();
      }}>
      <div className={`relative min-h-0 ${overVideo ? 'bg-black text-white' : ''} ${props.fillContainer ? 'flex-1' : 'aspect-video'}`}>
        {props.children}
        <div className="player-hit absolute inset-0 z-10" onClick={clickMedia} onDoubleClick={() => {
          window.clearTimeout(clickTimer.current);
          void toggleFullscreen();
        }} />
        <StatusMessageComponent streamKey={streamKey} state={state} />
        <div className={`player-chrome absolute inset-x-0 top-0 z-20 flex items-center gap-1 p-2 pb-5 @lg:p-3 @lg:pb-7 ${overVideo ? 'bg-linear-to-b from-black/50 to-transparent' : ''}`}>
          {switchProtocol && (
            <button type="button" className={`player-button gap-2 px-3 text-sm font-semibold ${controlSurface}`} aria-label={switchLabel} title={switchLabel} onClick={switchProtocol}>
              <ArrowsRightLeftIcon className="size-4!" />{protocol}
              {props.otherLive && <span className="size-2 rounded-full bg-emerald-400" />}
            </button>
          )}
          {live && <span className="ml-2 truncate text-sm font-semibold drop-shadow" title={streamKey}>{streamKey}</span>}
          <span className="flex-1" />
          {cinemaButton && <div className={`rounded-full @md:hidden ${controlSurface}`}>{cinemaButton}</div>}
          {props.onToggleChat && !fullscreen && (
            <button type="button" className={`player-button aria-pressed:bg-brand ${controlSurface}`} title={t.chat} aria-label={t.chat} aria-pressed={props.isChatOpen} onClick={props.onToggleChat}>
              <ChatBubbleLeftRightIcon />
            </button>
          )}
          {props.onCloseStream && !fullscreen && (
            <button type="button" className={`player-button ${controlSurface}`} aria-label={t.close} title={t.close} onClick={props.onCloseStream}><XMarkIcon /></button>
          )}
        </div>
        {live && (paused || blocked) && (
          <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
            <button type="button" className="player-button pointer-events-auto gap-2 bg-black/70 px-4 font-medium backdrop-blur-md" onClick={paused ? togglePlayback : toggleMute}>
              {paused ? <><PlayIcon /> {t.play}</> : <><SpeakerWaveIcon /> {t.unmute}</>}
            </button>
          </div>
        )}
        {session.reactions.map(reaction => (
          <HeartIcon key={reaction.id} className="animate-reaction-float pointer-events-none absolute right-5 bottom-12 z-20 size-7 text-rose-500 drop-shadow"
            style={Object.assign<CSSProperties, Record<string, string>>({}, { '--reaction-x': `${reaction.x}px` })} onAnimationEnd={() => session.removeReaction(reaction.id)} />
        ))}
      </div>
      <div className={`player-drag-handle flex h-[48px] shrink-0 items-center gap-0.5 px-1 tabular-nums @lg:gap-1 @lg:px-2 ${overlay ? 'player-chrome absolute inset-x-0 bottom-0 z-20' : ''} ${overlay && overVideo ? 'bg-black/65 text-white backdrop-blur-md' : ''}`}>
        <button type="button" className="player-button" aria-label={playbackLabel} title={`${playbackLabel} (K)`} disabled={!live} onClick={togglePlayback}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <button type="button" className="player-button" aria-label={soundLabel} title={`${soundLabel} (M)`} onClick={toggleMute}>
          {silent ? <SpeakerXMarkIcon /> : <SpeakerWaveIcon />}
        </button>
        <input ref={slider} type="range" aria-label={t.volume} title={`${volume}%`} min="0" max="100" value={silent ? 0 : volume} onChange={event => changeVolume(event.target.valueAsNumber)}
          className="hidden h-10 w-10 cursor-pointer accent-brand @[340px]:block @[406px]:w-12 @md:mr-1 @xl:w-20" />
        {props.controls}
        <button type="button" className="player-button" title={t.retry} aria-label={t.retry} onClick={props.retry}><ArrowPathIcon /></button>
        {cinemaButton && <div className="hidden @md:flex">{cinemaButton}</div>}
        <button type="button" className="player-button" title={`${fullscreenLabel} (F)`} aria-label={fullscreenLabel} onClick={() => void toggleFullscreen()}>
          {fullscreen ? <ArrowsPointingInIcon /> : <ArrowsPointingOutIcon />}
        </button>
      </div>
    </div>
  );
}
