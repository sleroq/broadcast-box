import { Dispatch, SetStateAction } from "react";

interface Props {
  label?: string;
  value?: string;
  setValue: Dispatch<SetStateAction<string>>;

  onKeyUp?: () => void;
  onEnterKeyUp?: () => void;
  placeholder?: string;
  classNames?: string;
  hasAutofocus?: boolean;
}

export default function Input(props: Props) {

  return (
    <label>
      {props.label && (
        <span className='block text-sm font-bold mb-2'>
          {props.label}
        </span>
      )}

      <input
        type='text'
        value={props.value}
        placeholder={props.placeholder}
        autoFocus={props.hasAutofocus}
        onChange={(e) => props.setValue(() => (e.target.value))}
        onKeyUp={(e => {
          if (e.key === "Enter") {
            props.onEnterKeyUp?.()
          } else {
            props.onKeyUp?.()
          }
        })}
        className={`field ${props.classNames ?? ""}`}
      />
    </label>
  );
}

