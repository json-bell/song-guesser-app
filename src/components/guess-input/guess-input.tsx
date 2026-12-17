import { ReactNode, useState } from "react";
import TextInput from "../text-input/text-input";

type GuessInputProps = {
  onSubmit: (guess: string) => void;
  clearOnSubmit?: boolean;
  className?: string;
  // Shown after the submit button (e.g. what the last guess did).
  children?: ReactNode;
};

const GuessInput = ({
  onSubmit,
  clearOnSubmit = true,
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
      className={className}
    >
      <TextInput
        size="md"
        placeholder="Guess a word"
        aria-label="Guess a word"
        autoComplete="off"
        value={inputValue}
        onChange={setInputValue}
      />
      <button type="submit">Submit</button>
      {children}
    </form>
  );
};

export default GuessInput;
