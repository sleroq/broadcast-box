import { ReactNode, useContext, useEffect, useId, useRef } from 'react';
import { LocaleContext } from '../../providers/LocaleProvider';
import ErrorMessagePanel from './ErrorMessagePanel';

interface Props {
  title: string;
  message: string;
  errorTitle?: string;
  errorMessage?: string;
  canCloseOnBackgroundClick?: boolean;
  onDismiss: () => void;
  onConfirm?: () => void;
  confirmLabel?: string;
  children?: ReactNode;
}

export default function Modal(props: Props) {
  const { locale } = useContext(LocaleContext);
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-surface text-foreground backdrop:bg-black/65"
      onCancel={props.onDismiss}
      onClick={event => {
        if (event.target === event.currentTarget && props.canCloseOnBackgroundClick) props.onDismiss();
      }}
    >
      <div className="space-y-4 p-6 wrap-anywhere">
        <div>
          <h2 id={titleId} className="text-xl font-semibold">{props.title}</h2>
          <p className="mt-1 text-muted">{props.message}</p>
        </div>
        {props.errorMessage && <ErrorMessagePanel title={props.errorTitle ?? locale.player_header.error} message={props.errorMessage} />}
        {props.children}
        <div className="flex flex-wrap gap-2">
          {props.onConfirm && (
            <button type="button" className="action" onClick={props.onConfirm}>
              {props.confirmLabel ?? locale.shared_component_text_input_modal.button_accept}
            </button>
          )}
          <button type="button" className="rounded-xl px-4 py-2 hover:bg-input" onClick={props.onDismiss}>
            {locale.navigation.close}
          </button>
        </div>
      </div>
    </dialog>
  );
}
