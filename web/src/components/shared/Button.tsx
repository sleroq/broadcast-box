import { getIcon, IconType } from "./Icons";

interface Props {
  title?: string;
  subTitle?: string;
  isDisabled?: boolean;
  onClick?: () => void;

  color?: "Accept" | "Deny"
  iconLeft?: IconType
  iconRight?: IconType
  classNames?: string;

  stretch?: boolean;
  center?: boolean;
}

export default function Button(props: Props) {

  const color = props.color === "Deny" ? "bg-red-700 text-white enabled:hover:bg-red-800" : "";
  return (
    <button
      type="button"
      disabled={props.isDisabled}
      className={`action max-w-full ${props.stretch ? "w-full" : "w-fit"} ${color} ${props.classNames ?? ""}`}
      onClick={props.onClick}
    >
      {props.iconLeft && getIcon(props.iconLeft)}
      <span className="wrap-anywhere">
        {props.title}
        {props.subTitle && <span className="block font-normal">{props.subTitle}</span>}
      </span>
      {props.iconRight && getIcon(props.iconRight)}
    </button>
  );
}
