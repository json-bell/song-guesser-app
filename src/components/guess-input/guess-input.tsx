import { useState } from "react";
import TextInput from "../text-input/text-input";

type GuessInputProps = {
  onSubmit: (guess: string) => void;
  clearOnSubmit?: boolean;
  className?: string;
};

const GuessInput = ({
  onSubmit,
  clearOnSubmit = true,
  className,
}: GuessInputProps) => {
  const [inputValue, setInputValue] = useState<string>("");

  return (
    <form
      action="submit"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(inputValue.toLowerCase());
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
    </form>
  );
};

export default GuessInput;
