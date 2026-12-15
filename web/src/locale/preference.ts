import type { localeTypes } from './localeInterface';

export const languages: { value: localeTypes; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'da', label: 'Dansk' },
  { value: 'uk', label: 'Українська' },
  { value: 'ru', label: 'Русский' },
];

export type LanguagePreference = 'system' | localeTypes;

export function languagePreference(value: string | null): LanguagePreference {
  if (value === 'dk') return 'da'; // Saved by older versions.
  return value && isSupported(value) ? value : 'system';
}

function isSupported(code: string): code is localeTypes {
  return languages.some(language => language.value === code);
}

export function browserLanguage(languages: readonly string[]): localeTypes {
  for (const tag of languages) {
    const code = tag.split('-')[0].toLowerCase();
    if (isSupported(code)) return code;
  }
  return 'en';
}
