import { createContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { localeInterface } from '../locale/localeInterface';
import { browserLanguage, languagePreference, type LanguagePreference } from '../locale/preference';
import en from '../locale/en';
import da from '../locale/da';
import uk from '../locale/uk';
import ru from '../locale/ru';

const translations = { en, da, uk, ru };

interface LocaleProviderContextProps {
  locale: localeInterface;
  preference: LanguagePreference;
  setLocale(value: string): void;
}

export const LocaleContext = createContext<LocaleProviderContextProps>({
  locale: en,
  preference: 'system',
  setLocale: () => {},
});

function subscribeToLanguage(change: () => void) {
  window.addEventListener('languagechange', change);
  return () => window.removeEventListener('languagechange', change);
}

function getBrowserLanguage() {
  return browserLanguage(navigator.languages?.length ? navigator.languages : [navigator.language]);
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(() => languagePreference(localStorage.getItem('locale')));
  const browser = useSyncExternalStore(subscribeToLanguage, getBrowserLanguage);
  const locale = translations[preference === 'system' ? browser : preference];

  useEffect(() => {
    if (preference === 'system') localStorage.removeItem('locale');
    else localStorage.setItem('locale', preference);
  }, [preference]);

  const state = useMemo(() => ({
    locale,
    preference,
    setLocale: (value: string) => setPreference(languagePreference(value)),
  }), [locale, preference]);

  return <LocaleContext.Provider value={state}>{children}</LocaleContext.Provider>;
}
