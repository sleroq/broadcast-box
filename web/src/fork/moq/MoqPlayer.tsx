import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import '@moq/watch/element';
import type MoqWatch from '@moq/watch/element';
import type { Signals } from '@moq/watch';
import { Cog6ToothIcon, SignalIcon } from '@heroicons/react/20/solid';
import { LocaleContext } from '../../providers/LocaleProvider';
import type { PlayerProps } from '../../components/player/Player';
import PlayerFrame from '../../components/player/PlayerFrame';
import CurrentViewersComponent from '../../components/player/components/CurrentViewersComponent';
import type { PlaybackState } from '../../components/player/components/StatusMessageComponent';
import { usePeerSession } from '../../components/player/usePeerSession';
import { useSound } from '../../components/player/useSound';
import { relayUrl } from './config';
import { Adaptation, PlaybackHealth, profiles } from './playback';
import DelayControl from './DelayControl';
import { NativeSettings } from './settings';

function initialDelay(key: string) {
  const stored = localStorage.getItem(key);
  const preset = profiles.find(profile => profile === stored);
  return preset ? new Adaptation(preset) : Number(stored) > 0 ? new Adaptation('custom', Number(stored)) : new Adaptation();
}

export default function MoqPlayer(props: PlayerProps & { onWebrtcLiveChange(live: boolean): void }) {
  const { streamKey, onStreamStatusChange, onLiveChange } = props;
  const { locale: { player: t } } = useContext(LocaleContext);
  const session = usePeerSession(props, false, props.onWebrtcLiveChange);
  const { status, videoRef } = session;
  const sound = useSound(streamKey, props.startMuted ?? false);
  const { muted, volume, setBlocked } = sound;
  const hostRef = useRef<HTMLDivElement>(null);
  const watchRef = useRef<MoqWatch | null>(null);
  const settingsRef = useRef<NativeSettings | null>(null);
  const delayKey = `broadcast-box.delay.${streamKey}`;
  const [initial] = useState(() => initialDelay(delayKey));
  const adaptation = useRef(initial);
  const [profile, setProfile] = useState(initial.profile);
  const [delay, setDelay] = useState(initial.delay);
  const [state, setState] = useState<PlaybackState>('Loading');
  const [display, setDisplay] = useState<{ width: number; height: number }>();
  const [isOnline, setIsOnline] = useState(false);
  const [paused, setPaused] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const selectDelay = useCallback((next: Adaptation) => {
    adaptation.current = next;
    setProfile(next.profile);
    setDelay(next.delay);
    watchRef.current?.setAttribute('delay', `${next.delay}ms`);
    localStorage.setItem(delayKey, next.profile === 'custom' ? String(next.delay) : next.profile);
  }, [delayKey]);

  useEffect(() => {
    const host = hostRef.current!;
    const watch = document.createElement('moq-watch');
    // SAFETY: The Vite build patches the pinned decoder to expose this signal.
    const { decodeError } = watch.video.out as typeof watch.video.out & { decodeError: Signals.Getter<DOMException | undefined> };
    const canvas = document.createElement('canvas');
    canvas.className = 'block w-full h-full! object-contain';
    watch.className = 'w-full h-full';
    watch.appendChild(canvas);
    watch.setAttribute('delay', `${adaptation.current.delay}ms`);
    watch.name = streamKey;
    watch.url = relayUrl;
    watchRef.current = watch;
    function applyNativeDelay(value: MoqWatch['delay']) {
      selectDelay(value === 'auto' ? new Adaptation() : new Adaptation('custom', value === 'instant' ? 100 : value));
    }
    adaptation.current.resetHealth();
    const settings = NativeSettings.mount(host, watch, applyNativeDelay);
    settingsRef.current = settings;
    const health = new PlaybackHealth();
    let connectedBefore = false;
    let offlineSince: number | undefined;
    let previousLive: boolean | undefined;
    let audioContext: AudioContext | undefined;
    let previousState: PlaybackState | undefined;
    let previousOnline: boolean | undefined;
    let restarting = false;

    function updateAudio() {
      setBlocked(!!audioContext && audioContext.state !== 'running' && !watch.muted);
    }
    function bindAudio(context: AudioContext | undefined) {
      audioContext?.removeEventListener('statechange', updateAudio);
      audioContext = context;
      context?.addEventListener('statechange', updateAudio);
      updateAudio();
    }

    // The transport already reconnects with backoff. Monitor media separately:
    // a live announcement alone does not mean the viewer has a decoded frame.
    function sample() {
      if (restarting) return;
      const now = performance.now();
      const connected = watch.connection.status.peek() === 'connected';
      const broadcast = watch.broadcast.out.status.peek();
      const live = connected && broadcast === 'live';
      const offline = connected && broadcast === 'offline';
      const unsupported = watch.video.source.out.error.peek() === 'unsupported';
      const error = watch.connection.error.peek() || decodeError.peek();
      const videoActive = watch.renderer.out.visible.peek() && !!watch.video.source.out.config.peek();
      const audioActive = watch.emitter.out.enabled.peek() && audioContext?.state === 'running' && !!watch.audio.source.out.config.peek();
      const ready = watch.renderer.out.timestamp.peek() !== undefined || (!videoActive && !!watch.audio.source.out.config.peek());
      const watching = connected && !watch.paused && !document.hidden && !unsupported && !error;
      const active = live && watching && !!watch.broadcast.out.active.peek() && (videoActive || audioActive);
      const stalled = (videoActive && watch.video.out.stalled.peek()) || (audioActive && watch.audio.out.stalled.peek());
      const waiting = !connected || broadcast === 'loading' || (live && watching && !ready && watch.renderer.out.visible.peek());
      const { timedOut, buffering, reset, reconnect } = health.sample(now, watching, active && stalled, waiting);
      if (reconnect) {
        restarting = true;
        setState('Reconnecting');
        setAttempt(n => n + 1);
        return;
      }
      if (reset) watch.reset();
      const nextDelay = adaptation.current.sample(now, active, stalled);
      if (watch.controls.delay.peek() !== nextDelay) {
        watch.setAttribute('delay', `${nextDelay}ms`);
        setDelay(nextDelay);
      }

      // Offline is also the initial value while waiting for relay announcements.
      offlineSince = offline ? offlineSince ?? now : undefined;
      const confirmedOffline = offlineSince !== undefined && now - offlineSince >= 1000;
      const nextLive = error || unsupported || timedOut || confirmedOffline ? false : live ? true : undefined;
      if (nextLive !== previousLive) {
        previousLive = nextLive;
        onLiveChange?.(nextLive);
      }
      connectedBefore ||= connected;
      const nextState = unsupported ? 'Unsupported' : error ? 'Error' : confirmedOffline ? 'Offline'
        : timedOut || (!connected && connectedBefore) ? 'Reconnecting' : buffering ? 'Buffering'
        : live && (ready || watch.paused) ? 'Playing' : 'Loading';
      if (previousState !== nextState) {
        previousState = nextState;
        setState(nextState);
      }
      if (live !== previousOnline) {
        previousOnline = live;
        setIsOnline(live);
      }
    }

    const dispose = [
      watch.connection.status.subscribe(sample),
      watch.connection.error.subscribe(sample),
      watch.broadcast.out.status.subscribe(sample),
      watch.video.out.display.subscribe(display => {
        if (display?.width && display.height) setDisplay(display);
      }),
      watch.audio.out.context.subscribe(bindAudio),
      watch.controls.muted.subscribe(updateAudio),
      watch.controls.paused.subscribe(setPaused),
      watch.controls.delay.subscribe(value => {
        if (value !== adaptation.current.delay) applyNativeDelay(value);
      }),
    ];
    const timer = window.setInterval(sample, 250);
    return () => {
      clearInterval(timer);
      audioContext?.removeEventListener('statechange', updateAudio);
      dispose.forEach(unsubscribe => unsubscribe());
      settingsRef.current = null;
      settings.close();
      watchRef.current = null;
      watch.signals.close();
    };
  }, [streamKey, onLiveChange, attempt, selectDelay, setBlocked]);

  useEffect(() => {
    const watch = watchRef.current!;
    watch.muted = muted;
    // The element restores its own previous volume in a microtask on unmute.
    // Apply the user's stored level after that restoration, including on mount.
    const applyVolume = window.requestAnimationFrame(() => {
      if (watchRef.current === watch && !watch.muted) watch.volume = volume / 100;
    });
    watch.paused = paused;
    return () => window.cancelAnimationFrame(applyVolume);
  }, [attempt, volume, muted, paused]);

  useEffect(() => {
    onStreamStatusChange?.(streamKey, { ...status, streamKey, isOnline });
  }, [onStreamStatusChange, streamKey, status, isOnline]);

  function changeVolume(value: number) {
    const context = watchRef.current?.audio.out.context.peek();
    if (value && context && context.state !== 'running') {
      void context.resume().catch(() => setBlocked(true));
    }
    sound.changeVolume(value);
  }

  function goLive() {
    const watch = watchRef.current!;
    selectDelay(new Adaptation(profile, delay));
    watch.reset();
    setPaused(false);
  }

  return (
    <PlayerFrame {...props} protocol="MoQ" state={state} session={session} aspectRatio={display ? display.width / display.height : 16 / 9}
      paused={paused} togglePlayback={() => setPaused(!paused)} {...sound} changeVolume={changeVolume}
      retry={() => { onLiveChange?.(undefined); setState('Reconnecting'); setIsOnline(false); setAttempt(n => n + 1); }}
      controls={<>
        <button type="button" className="player-button gap-1 px-1 text-xs font-semibold" title={t.go_live} aria-label={t.go_live} disabled={!isOnline} onClick={goLive}>
          <SignalIcon className={isOnline && !paused ? 'text-accent' : ''} />
          <span className="hidden @[660px]:inline">{t.go_live}</span>
        </button>
        <span className="flex-1" />
        {isOnline && <CurrentViewersComponent currentViewersCount={status.viewers} />}
        {display && isOnline && <span className="mr-2 hidden text-sm opacity-75 @3xl:inline">{display.width} × {display.height}</span>}
        <DelayControl delay={delay} auto={profile === 'auto'} onChange={selectDelay} />
        <button type="button" className="player-button" title={t.settings} aria-label={t.settings} aria-haspopup="dialog" onClick={event => settingsRef.current?.toggle(event.currentTarget)}>
          <Cog6ToothIcon />
        </button>
      </>}>
      <div ref={hostRef} className="size-full" />
      <video ref={videoRef} hidden muted playsInline />
    </PlayerFrame>
  );
}
