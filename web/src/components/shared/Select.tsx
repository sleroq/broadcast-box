import type { KeyboardEvent, ReactNode } from 'react';
import { CheckIcon } from '@heroicons/react/20/solid';
import Popover from './Popover';

interface SelectProps {
  label: string;
  icon: ReactNode;
  className: string;
  value?: string;
  options: { value: string; label: string; icon?: ReactNode }[];
  onChange(value: string): void;
}

function navigate(event: KeyboardEvent<HTMLButtonElement>) {
  const options = Array.from(event.currentTarget.parentElement!.querySelectorAll('button'));
  const index = options.indexOf(event.currentTarget);
  let next: number;
  switch (event.key) {
    case 'ArrowDown': next = (index + 1) % options.length; break;
    case 'ArrowUp': next = (index + options.length - 1) % options.length; break;
    case 'Home': next = 0; break;
    case 'End': next = options.length - 1; break;
    default: return;
  }
  event.preventDefault();
  options[next].focus();
}

export default function Select({ label, icon, className, value, options, onChange }: SelectProps) {
  return (
    <Popover label={label} trigger={icon} triggerClass={className} role="listbox" width="w-52">
      <div aria-hidden="true" className="px-3 py-2 text-xs font-medium text-muted">{label}</div>
      {options.map(option => (
        <button key={option.value} type="button" role="option" aria-selected={value === option.value}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-start hover:bg-input aria-selected:bg-input aria-selected:font-medium"
          tabIndex={-1} onKeyDown={navigate}
          onClick={event => {
            event.currentTarget.parentElement!.hidePopover();
            onChange(option.value);
          }}>
          {option.icon}
          <span className="flex-1 wrap-anywhere">{option.label}</span>
          {value === option.value && <CheckIcon className="size-5 shrink-0 text-accent" />}
        </button>
      ))}
    </Popover>
  );
}
