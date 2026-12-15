import { useContext, useState } from 'react';
import { LanguageIcon, SwatchIcon, MoonIcon, SunIcon, ComputerDesktopIcon, CloudIcon } from '@heroicons/react/24/outline';
import { LocaleContext } from '../../providers/LocaleProvider';
import { languages } from '../../locale/preference';
import Select from '../shared/Select';

const themes = [
  { id: 'dark', Icon: MoonIcon },
  { id: 'light', Icon: SunIcon },
  { id: 'system', Icon: ComputerDesktopIcon },
  { id: 'ocean', Icon: CloudIcon },
] as const;

export default function Preferences() {
  const { locale, preference, setLocale } = useContext(LocaleContext);
  const { navigation } = locale;
  const [theme, setTheme] = useState(() => themes.find(item => item.id === document.documentElement.dataset.theme)?.id ?? 'system');
  const control = 'flex size-11 items-center justify-center rounded-xl text-muted hover:bg-input hover:text-foreground aria-expanded:bg-input aria-expanded:text-foreground';

  return (
    <div className="flex">
      <Select label={navigation.theme} icon={<SwatchIcon className="size-6" />} className={control}
        value={theme} options={themes.map(({ id, Icon }) => ({ value: id, label: navigation.themes[id], icon: <Icon className="size-5" /> }))}
        onChange={value => {
          const next = themes.find(item => item.id === value)!;
          document.documentElement.dataset.theme = next.id;
          localStorage.setItem('theme', next.id);
          setTheme(next.id);
        }} />
      <Select label={navigation.language} icon={<LanguageIcon className="size-6" />} className={control}
        value={preference} onChange={setLocale} options={[
          { value: 'system', label: navigation.browser_language },
          ...languages,
        ]} />
    </div>
  );
}
