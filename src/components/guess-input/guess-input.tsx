import { ReactNode, useState } from "react";
import TextInput from "../text-input/text-input";

type GuessInputProps = {
  onSubmit: (guess: string) => void;
  clearOnSubmit?: boolean;
  // Also stops Enter from submitting; typing still works.
  isDisabled?: boolean;
  className?: string;
  // Shown after the submit button (e.g. what the last guess did).
  children?: ReactNode;
};

const GuessInput = ({
  onSubmit,
  clearOnSubmit = true,
  isDisabled = false,
  className,
  children,
}: GuessInputProps) => {
  const [inputValue, setInputValue] = useState<string>("");

  return (
    <form
      action="submit"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(inputValue);
        if (clearOnSubmit) setInputValue("");
      }}
      className={`flex flex-wrap items-center gap-2 ${className ?? ""}`}
    >
      <TextInput
        size="md"
        placeholder="Guess a word"
        aria-label="Guess a word"
        autoComplete="off"
        value={inputValue}
        onChange={setInputValue}
      />
      <button
        type="submit"
        disabled={isDisabled}
        className="border-2 border-border bg-surface rounded-[8px] px-2 py-1 cursor-pointer disabled:opacity-50"
      >
        Submit
      </button>
      {children}
    </form>
  );
};

export default GuessInput;
