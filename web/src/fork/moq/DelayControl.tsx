import { useContext } from 'react';
import { ChevronDownIcon, ClockIcon } from '@heroicons/react/20/solid';
import Popover from '../../components/shared/Popover';
import { LocaleContext } from '../../providers/LocaleProvider';
import { Adaptation, maxDelay, minDelay } from './playback';

interface DelayControlProps {
  auto: boolean;
  delay: number;
  onChange(next: Adaptation): void;
}

export default function DelayControl({ auto, delay, onChange }: DelayControlProps) {
  const { locale: { player } } = useContext(LocaleContext);
  const value = `${delay} ${player.ms}`;
  const setFixed = (ms: number) => onChange(new Adaptation('custom', ms));

  return (
    <Popover label={player.delay} triggerClass="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl px-1 text-xs @[330px]:text-sm hover:bg-current/10 aria-expanded:bg-current/10 @lg:px-2"
      trigger={<>
        <ClockIcon className="hidden size-4 @lg:block" />
        {auto && <span className="hidden @lg:inline">{player.auto}</span>}
        {value}
        <ChevronDownIcon className="hidden size-3.5 opacity-70 @[420px]:block" />
      </>}>
      <div className="px-2 pt-2 pb-1 tabular-nums">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium">{player.delay}</span>
          <span className="shrink-0 font-semibold text-accent">{value}</span>
        </div>
        <input type="range" min={minDelay} max={maxDelay} step={50} value={delay}
          className="block h-11 w-full cursor-pointer accent-brand" aria-label={player.fixed_delay} aria-valuetext={value}
          onChange={event => setFixed(event.target.valueAsNumber)} />
        <div className="-mt-1 flex justify-between text-xs text-muted">
          <span>{minDelay} {player.ms}</span><span>{maxDelay} {player.ms}</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-background p-1 text-xs font-medium">
          {['auto', 250, 750, 1000, 1500, maxDelay].map(preset => (
            <button type="button" key={preset} className="h-10 rounded-lg hover:bg-input aria-pressed:bg-brand aria-pressed:text-on-brand"
              aria-pressed={preset === 'auto' ? auto : !auto && delay === preset}
              onClick={() => typeof preset === 'number' ? setFixed(preset) : onChange(new Adaptation())}>
              {typeof preset === 'number' ? `${preset} ${player.ms}` : player.auto}
            </button>
          ))}
        </div>
      </div>
    </Popover>
  );
}
