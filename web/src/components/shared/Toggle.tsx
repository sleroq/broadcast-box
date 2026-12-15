import { getIcon, IconType } from "./Icons";

interface Props {
  titleLeft?: string;
  titleRight?: string;
  isDisabled?: boolean;
  onClickLeft?: () => void;
  onClickRight?: () => void;

  label?: string;
  selected?: "Left" | "Right"
  color?: "Accept" | "Deny"
  iconLeft?: IconType
  iconRight?: IconType
  classNames?: string;
}

export default function Toggle(props: Props) {
  return (
    <div role="group" aria-label={props.label}>
      {props.label && <span className="mb-2 block text-sm font-medium">{props.label}</span>}
      <div className="grid grid-cols-2 rounded-xl bg-background">
        {(["Left", "Right"] as const).map(side => {
          const icon = props[`icon${side}`];
          return (
            <button
              key={side}
              type="button"
              disabled={props.isDisabled}
              aria-pressed={props.selected === side}
              onClick={props[`onClick${side}`]}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-muted hover:text-foreground aria-pressed:bg-input aria-pressed:text-foreground aria-pressed:[&_svg]:text-accent"
            >
              {icon && getIcon(icon)}
              {props[`title${side}`]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
