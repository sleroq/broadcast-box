import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface PopoverProps {
  label: string;
  trigger: ReactNode;
  triggerClass: string;
  children: ReactNode;
  role?: 'listbox' | 'dialog';
  width?: string;
}

// The top layer keeps the panel clear of the grid's overflow clipping, even in fullscreen.
export default function Popover({ label, trigger, triggerClass, children, role = 'dialog', width = 'w-72' }: PopoverProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    if (!open) return;
    const anchor = button.current!;
    const popup = panel.current!;
    function position() {
      const rect = anchor.getBoundingClientRect();
      const above = rect.top - 16;
      const below = window.innerHeight - rect.bottom - 16;
      popup.style.maxHeight = `${Math.max(above, below)}px`;
      popup.style.top = `${below >= popup.offsetHeight || below >= above ? rect.bottom + 8 : rect.top - popup.offsetHeight - 8}px`;
      popup.style.left = `${Math.max(8, Math.min(rect.right - popup.offsetWidth, window.innerWidth - popup.offsetWidth - 8))}px`;
    }
    position();
    const target = popup.querySelector<HTMLElement>('[aria-selected=true], input') ?? popup.querySelector('button');
    target?.focus({ preventScroll: true });
    const observer = new ResizeObserver(position);
    observer.observe(popup);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open]);

  return (
    <>
      <button ref={button} type="button" className={triggerClass} title={label} aria-label={label}
        popoverTarget={id} aria-haspopup={role} aria-expanded={open} aria-controls={id}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}>
        {trigger}
      </button>
      <div id={id} ref={panel} popover="auto" role={role} aria-label={label}
        className={`player-drag-cancel fixed inset-auto m-0 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-2xl bg-surface p-2 text-sm text-foreground shadow-xl shadow-black/25 ${width} ${open ? '' : 'invisible'}`}
        onToggle={event => setOpen(event.currentTarget.matches(':popover-open'))}
        onBlur={event => {
          if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== button.current) {
            event.currentTarget.hidePopover();
          }
        }}>
        {children}
      </div>
    </>
  );
}
