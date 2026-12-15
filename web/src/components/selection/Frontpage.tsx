import { useContext, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRightIcon } from '@heroicons/react/20/solid';
import { LocaleContext } from '../../providers/LocaleProvider';
import Toggle from '../shared/Toggle';
import AvailableStreams from './AvailableStreams';
import ObsInstructions from './ObsInstructions';

export default function Frontpage() {
  const { locale: { frontpage } } = useContext(LocaleContext);
  const [watching, setWatching] = useState(true);
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:pt-20">
      <section className="rounded-3xl bg-surface p-5 sm:p-8">
        <Toggle
          titleLeft={frontpage.toggle_watch}
          onClickLeft={() => setWatching(true)}
          iconLeft="Play"
          titleRight={frontpage.toggle_stream}
          onClickRight={() => setWatching(false)}
          iconRight="Camera"
          selected={watching ? 'Left' : 'Right'}
        />
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">
          {watching ? frontpage.welcome : frontpage.publish_title}
        </h1>
        <p className="mt-2 text-pretty text-muted">{watching ? frontpage.welcome_subtitle : frontpage.publish_subtitle}</p>
        <form className="mt-6" onSubmit={event => {
          event.preventDefault();
          const key = String(new FormData(event.currentTarget).get('key')).trim().split('/').map(encodeURIComponent).join('/');
          navigate(watching ? `/${key}` : `/publish/${key}`);
        }}>
          <label className="block text-sm font-medium" htmlFor="stream-key">{frontpage.stream_input_label}</label>
          <input
            className="field mt-2"
            id="stream-key" name="key" type="text" required pattern=".*\S.*"
            placeholder={watching ? frontpage.stream_input_placeholder_join : frontpage.stream_input_placeholder_share}
            autoCapitalize="none" autoComplete="off" spellCheck={false}
          />
          <button type="submit" className="action mt-4 w-full">
            {watching ? frontpage.stream_button_stream_join : frontpage.stream_button_stream_start}
            <ArrowRightIcon className="size-5" />
          </button>
        </form>
        {!watching && <ObsInstructions />}
      </section>
      <section className="mt-8 px-1"><AvailableStreams /></section>
    </div>
  );
}
