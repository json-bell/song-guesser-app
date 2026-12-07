import { ComponentPropsWithoutRef } from "react";

const WIDTHS = {
  // A few characters: numbers, IDs.
  sm: "w-[7ch]",
  md: "w-48",
  full: "w-full",
} as const;

type TextInputProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "value" | "onChange" | "size"
> & {
  value: string;
  onChange: (value: string) => void;
  size?: keyof typeof WIDTHS;
};

// The app's styled, controlled text input. Other input props pass straight through.
const TextInput = ({
  value,
  onChange,
  size = "md",
  className,
  ...inputProps
}: TextInputProps) => {
  return (
    <input
      type="text"
      {...inputProps}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={
        `${WIDTHS[size]} border border-border bg-surface rounded-[6px] px-2 py-1 ` +
        "placeholder:text-muted focus:outline-2 focus:outline-offset-1 focus:outline-accent " +
        (className ?? "")
      }
    />
  );
};

export default TextInput;
