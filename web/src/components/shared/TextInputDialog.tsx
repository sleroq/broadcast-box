import { useContext } from 'react';
import { LocaleContext } from '../../providers/LocaleProvider';

interface Props {
  title: string;
  message: string;
  placeholder?: string;
  isSecret?: boolean;
  onAccept: (result: string) => void;
  buttonAcceptText?: string;
}

export default function TextInputDialog(props: Props) {
  const { locale } = useContext(LocaleContext);
  return (
    <form
      className="w-full max-w-md rounded-3xl bg-surface p-6"
      onSubmit={event => {
        event.preventDefault();
        props.onAccept(event.currentTarget.token.value);
      }}
    >
      <h1 className="text-2xl font-semibold">{props.title}</h1>
      <label className="mt-1 block text-muted">
        {props.message}
        <input
          className="field my-4"
          name="token"
          type={props.isSecret ? 'password' : 'text'}
          placeholder={props.placeholder}
          required
          autoFocus
        />
      </label>
      <button type="submit" className="action w-full">
        {props.buttonAcceptText ?? locale.shared_component_text_input_dialog.button_accept}
      </button>
    </form>
  );
}
