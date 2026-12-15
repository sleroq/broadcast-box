import { useContext } from 'react';
import { ArrowPathIcon, SignalSlashIcon, SignalIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { LocaleContext } from '../../../providers/LocaleProvider';

export type PlaybackState = 'Loading' | 'Playing' | 'Offline' | 'Error' | 'Reconnecting' | 'Buffering' | 'Unsupported';

export function StatusMessageComponent({ state, streamKey }: { state: PlaybackState; streamKey: string }) {
  const { locale } = useContext(LocaleContext);
  if (state === 'Playing') return null;
  const labels = {
    Offline: locale.player.stream_status_offline,
    Error: locale.player.message_error,
    Loading: locale.player.message_loading_video,
    Reconnecting: locale.player.reconnecting,
    Buffering: locale.player.buffering,
    Unsupported: locale.player.unsupported,
  };
  const Icon = state === 'Offline' ? SignalSlashIcon : state === 'Error' || state === 'Unsupported' ? ExclamationTriangleIcon
    : state === 'Loading' ? SignalIcon : ArrowPathIcon;
  return (
    <div role="status" className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-1 px-4 ${state === 'Buffering' ? 'bg-black/40' : 'bg-surface'}`}>
      <Icon className={`mb-1 size-7 text-accent @lg:mb-3 @lg:size-12 ${Icon === ArrowPathIcon ? 'motion-safe:animate-spin' : ''}`} />
      <span className="max-w-full truncate text-base font-semibold @lg:text-2xl" title={streamKey}>{streamKey}</span>
      <span className={`text-sm @lg:text-base ${state === 'Buffering' ? 'text-white/70' : 'text-muted'}`}>{labels[state]}</span>
    </div>
  );
}
