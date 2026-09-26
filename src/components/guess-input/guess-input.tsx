import { useState } from "react";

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
      <input
        type="text"
        placeholder="Guess a word"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
      />
      <button type="submit">Submit</button>
    </form>
  );
};

export default GuessInput;
