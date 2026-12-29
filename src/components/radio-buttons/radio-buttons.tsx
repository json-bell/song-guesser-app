import { ReactNode } from "react";

export type RadioOption<Value extends string> = {
  value: Value;
  label: string;
  // Decoration after the label, such as the colours it stands for.
  swatch?: ReactNode;
};

type RadioButtonsProps<Value extends string> = {
  // Groups the radios: unique on the page.
  name: string;
  options: readonly RadioOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

// Radios that look like buttons, the selected one filled. Put them in a <fieldset> whose
// <legend> names the group. They're real radios, hidden visually but not from the keyboard or
// screen readers: the label is the button. Forced colours drop backgrounds, so those need
// their own.
const RadioButtons = <Value extends string>({
  name,
  options,
  value: selected,
  onChange,
}: RadioButtonsProps<Value>) => (
  <div className="flex flex-wrap gap-2 my-2">
    {options.map(({ value, label, swatch }) => (
      <label
        key={value}
        className={
          "relative inline-flex items-center gap-2 border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer " +
          "hover:bg-surface-raised " +
          "has-checked:bg-accent has-checked:border-accent has-checked:text-accent-contrast " +
          "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent " +
          "forced-colors:has-checked:forced-color-adjust-none forced-colors:has-checked:bg-[Highlight] " +
          "forced-colors:has-checked:text-[HighlightText]"
        }
      >
        <input
          type="radio"
          name={name}
          value={value}
          checked={selected === value}
          onChange={() => onChange(value)}
          className="sr-only"
        />
        {label}
        {swatch}
      </label>
    ))}
  </div>
);

export default RadioButtons;
