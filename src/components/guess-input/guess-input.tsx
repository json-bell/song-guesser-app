import { useState } from "react";

type GuessInputProps = {
  onSubmit: (guess: string) => void;
  clearOnSubmit?: boolean;
};

const GuessInput = ({ onSubmit, clearOnSubmit = true }: GuessInputProps) => {
  const [inputValue, setInputValue] = useState<string>("");

  return (
    <form
      action="submit"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(inputValue);
        if (clearOnSubmit) setInputValue("");
      }}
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
