import { useContext, useEffect, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon, ClipboardDocumentIcon } from '@heroicons/react/20/solid';
import { LocaleContext } from '../../providers/LocaleProvider';

export default function ObsInstructions() {
  const { locale: { frontpage: { obs } } } = useContext(LocaleContext);
  const server = new URL('/api/whip', window.location.origin).href;
  const address = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyServer() {
    try {
      await navigator.clipboard.writeText(server);
      setCopied(true);
    } catch {
      address.current?.select();
    }
  }

  return (
    <details className="group mt-5 text-sm">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-2 font-semibold hover:bg-input [&::-webkit-details-marker]:hidden">
        {obs.title}
        <ChevronDownIcon className="size-5 text-muted group-open:rotate-180" />
      </summary>
      <ol className="mt-2 list-decimal space-y-3 pl-6 leading-relaxed text-muted marker:text-accent">
        <li>{obs.service}</li>
        <li>
          {obs.server}
          <div className="mt-2 flex items-center rounded-xl bg-input p-1 text-foreground">
            <input ref={address} readOnly type="url" value={server} aria-label={obs.server}
              className="min-w-0 flex-1 rounded-lg px-2 py-2 font-mono text-xs" />
            <button type="button" className="grid size-10 shrink-0 place-items-center rounded-lg hover:bg-foreground/10"
              onClick={copyServer} aria-label={obs.copy} title={copied ? obs.copied : obs.copy}>
              <span role="status" className="sr-only">{copied ? obs.copied : obs.copy}</span>
              {copied ? <CheckIcon className="size-5 text-accent" /> : <ClipboardDocumentIcon className="size-5" />}
            </button>
          </div>
        </li>
        <li>{obs.token}</li>
      </ol>
    </details>
  );
}
