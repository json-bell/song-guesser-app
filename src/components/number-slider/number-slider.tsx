"use client";

import { useId, useState } from "react";
import TextInput from "../text-input/text-input";

type NumberSliderProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
};

const DECIMALS = 2;

// A slider and a number box for one value, kept in sync. Only in-range numbers ever reach
// onChange: typing commits valid values as you go, and leaving the box clamps or reverts.
const NumberSlider = ({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  disabled = false,
}: NumberSliderProps) => {
  const id = useId();
  // What's typed while the box is focused; null shows the current value.
  const [draft, setDraft] = useState<string | null>(null);

  const parse = (text: string): number | null => {
    const parsed = Number(text);
    return text.trim() !== "" && Number.isFinite(parsed) ? parsed : null;
  };

  return (
    <div className="flex gap-3 items-center">
      <label htmlFor={id} className="w-48">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-accent cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      />
      <TextInput
        size="sm"
        disabled={disabled}
        inputMode="decimal"
        aria-label={label}
        value={draft ?? value.toFixed(DECIMALS)}
        onFocus={() => setDraft(value.toFixed(DECIMALS))}
        onChange={(text) => {
          setDraft(text);
          const parsed = parse(text);
          if (parsed !== null && parsed >= min && parsed <= max)
            onChange(parsed);
        }}
        onBlur={() => {
          const parsed = parse(draft ?? "");
          if (parsed !== null) onChange(Math.min(max, Math.max(min, parsed)));
          setDraft(null);
        }}
        className="font-mono text-right disabled:cursor-not-allowed disabled:text-muted"
      />
    </div>
  );
};

export default NumberSlider;
