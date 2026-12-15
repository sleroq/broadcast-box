import '@moq/watch/ui';
import type MoqWatch from '@moq/watch/element';

export type NativeSettings = ReturnType<typeof NativeSettings.mount>;

export const NativeSettings = {
  mount(host: HTMLElement, watch: MoqWatch, onDelaySelection: (value: MoqWatch['delay']) => void) {
    const ui = document.createElement('moq-watch-ui');
    ui.className = 'block w-full h-full';
    const root = ui.shadowRoot!;
    const style = document.createElement('style');
    style.textContent = `
      .player { height: 100%; border-radius: 0; background: transparent; }
      .chrome, .center, .scrim { display: none; }
      .player:not(.player--chrome) { cursor: default; }
      .panel { z-index: 80; border: 0; background: rgb(24 24 27 / .94); }
      .panel-head { border: 0; }
      .panel-tab--active { color: var(--color-accent); color-scheme: dark; }
      @media (max-width: 640px) {
        .panel { inset: 0; width: 100%; max-width: none; }
        .panel-head { padding-block: 0; }
        .panel-tabs { padding-block: 0; }
        .panel-tab { flex-direction: row; }
      }
      .panel:not(.panel--open) { visibility: hidden; }
    `;
    root.appendChild(style);
    ui.appendChild(watch);
    host.appendChild(ui);

    let trigger: HTMLButtonElement | undefined;
    function nativeToggle() {
      root.querySelector<HTMLButtonElement>('.chrome button[aria-expanded]')!.click();
    }
    root.addEventListener('click', event => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest('.panel-head button')) {
        trigger?.setAttribute('aria-expanded', 'false');
        trigger?.focus();
      }
      const preset = event.target.closest('.latency-presets .chip');
      if (preset) onDelaySelection(preset.textContent === 'Auto' ? 'auto' : watch.controls.delay.peek());
    });
    root.addEventListener('mousedown', event => {
      if (event.target instanceof Element && event.target.closest('.buffer-visualization')) onDelaySelection(watch.controls.delay.peek());
    });
    root.addEventListener('keydown', event => {
      if (event instanceof KeyboardEvent && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)
        && event.target instanceof Element && event.target.closest('.buffer-visualization')) onDelaySelection(watch.controls.delay.peek());
    });
    ui.addEventListener('keydown', event => {
      if (event.key === 'Escape' && root.querySelector('.panel--open')) {
        event.preventDefault();
        nativeToggle();
        trigger?.setAttribute('aria-expanded', 'false');
        trigger?.focus();
      }
    });

    return {
      toggle(button: HTMLButtonElement) {
        trigger = button;
        const opening = !root.querySelector('.panel--open');
        nativeToggle();
        // The native panel renders after its signal effects have flushed.
        requestAnimationFrame(() => {
          if (!ui.isConnected) return;
          button.setAttribute('aria-expanded', String(opening));
          if (opening) root.querySelector<HTMLButtonElement>('.panel--open .panel-tab[aria-selected="true"]')?.focus();
          else button.focus();
        });
      },
      close() {
        ui.remove();
      },
    };
  },
};
