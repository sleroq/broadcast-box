import { useContext, useEffect } from 'react';
import { Link, Outlet } from 'react-router';
import { CinemaModeContext } from '../../providers/CinemaModeProvider';
import { LocaleContext } from '../../providers/LocaleProvider';
import Preferences from './Preferences';

export default function RootWrapper() {
  const { cinemaMode } = useContext(CinemaModeContext);
  const { locale } = useContext(LocaleContext);
  useEffect(() => {
    document.documentElement.lang = locale.locale;
  }, [locale.locale]);

  return (
    <div className="flex min-h-dvh flex-col">
      {!cinemaMode && (
        <nav className="fixed inset-x-0 top-0 z-50 bg-surface">
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:bg-input focus:p-4">{locale.navigation.skip}</a>
          <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-3 sm:px-8">
            <Link to="/" className="flex items-center gap-2 font-bold tracking-tight sm:text-xl">
              <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 rounded-[10px] bg-brand text-on-brand">
                <path d="M6 14v4m5-9v14m5-18v22m5-16v10m5-7v4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Broadcast Box
            </Link>
            <Preferences />
          </div>
        </nav>
      )}
      <main id="main" tabIndex={-1} className={cinemaMode ? 'grow' : 'grow pt-14'}>
        <Outlet />
      </main>
      {!cinemaMode && (
        <footer className="flex justify-center gap-6 py-6 text-sm text-muted [&_a]:py-3 [&_a:hover]:underline">
          <a href="https://github.com/Glimesh/broadcast-box">GitHub</a>
          <a href="https://pion.ly">Pion</a>
          <a href="https://glimesh.tv">Glimesh</a>
        </footer>
      )}
    </div>
  );
}
