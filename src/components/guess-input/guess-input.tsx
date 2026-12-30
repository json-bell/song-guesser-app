import { PIN_GUESS_BOX } from "@/libs/pinChoice";
import { useStoredChoice } from "@/libs/useStoredChoice";
import { ReactNode, useState } from "react";
import PinIcon from "../icons/pin-icon";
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
  const [pin, setPin] = useStoredChoice(PIN_GUESS_BOX);
  const isPinned = pin === "on";

  return (
    <form
      action="submit"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(inputValue);
        if (clearOnSubmit) setInputValue("");
      }}
      className={`flex flex-wrap items-center gap-2 ${isPinned ? "sticky top-0 z-10" : ""} ${className ?? ""}`}
    >
      {/* Grouped, so the text after it never changes the width of the text box. */}
      <div className="flex flex-wrap items-center gap-2">
        <TextInput
          size="md"
          placeholder="Guess a word"
          aria-label="Guess a word"
          autoComplete="off"
          value={inputValue}
          onChange={setInputValue}
          className="basis-32 grow min-w-0 max-w-48"
        />
        {/* Together, so both move to a second line once the text box is at its narrowest. */}
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={isDisabled}
            className="border-2 border-border bg-surface rounded-[8px] px-2 py-1 cursor-pointer disabled:opacity-50"
          >
            Submit
          </button>
          <button
            type="button"
            aria-label="Keep the guess box on screen"
            aria-pressed={isPinned}
            title={isPinned ? "Let it scroll away" : "Keep it on screen"}
            onClick={() => setPin(isPinned ? "off" : "on")}
            className="shrink-0 grid place-items-center border border-border bg-surface-raised rounded-[6px] p-2 text-lg cursor-pointer"
          >
            <PinIcon
              isFilled={isPinned}
              className={isPinned ? "text-accent" : ""}
            />
          </button>
        </div>
      </div>
      {children}
    </form>
  );
};

export default GuessInput;
