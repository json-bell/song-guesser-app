"use client";

import { DIMMING } from "@/libs/displaySettings";
import { Highlight } from "@/libs/guessResults";
import { readChoice } from "@/libs/storedChoice";
import { TUTORIAL } from "@/libs/tutorialChoice";
import { useHintColours } from "@/libs/useHintColours";
import { useStoredChoice } from "@/libs/useStoredChoice";
import { useEffect } from "react";
import { Word } from "../hidden-tokens/hidden-tokens";
import Modal, { ModalRef } from "../modal/modal";
import { HintStrip } from "../settings-menu/swatches";

type ExampleWordProps = {
  text: string;
  // 0 is the farthest hint, 1 the closest. Left out for a revealed word.
  hintPosition?: number;
  highlight?: Highlight;
};

// The game's own word, so it follows the settings.
const ExampleWord = ({ text, hintPosition, highlight }: ExampleWordProps) => (
  <Word
    word={{
      len: text.length,
      closestGuess: text,
      similarity: hintPosition ?? 1,
      guessIsCorrect: hintPosition === undefined,
      foundBy: text,
    }}
    highlight={highlight}
    hintRange={{ hintAt: 0, revealAt: 1 }}
  />
);

// Inert, as words are buttons in the game but do nothing here.
const EXAMPLES = "flex flex-wrap items-center gap-2 mt-2 font-mono";

type TutorialProps = {
  dialogRef: ModalRef;
  onChangeStyles: () => void;
};

// Opens by itself when the site loads, until "Don't show this again" is ticked. It's in the
// header, which stays mounted between pages, so only a reload brings it back.
const Tutorial = ({ dialogRef, onChangeStyles }: TutorialProps) => {
  const hintColours = useHintColours();
  const [dimming] = useStoredChoice(DIMMING);
  const [tutorial, setTutorial] = useStoredChoice(TUTORIAL);

  useEffect(() => {
    const dialog = dialogRef.current;
    // Read directly: on the first render, the hook still has the server's default.
    if (dialog && !dialog.open && readChoice(TUTORIAL) === "show")
      dialog.showModal();
  }, [dialogRef]);

  return (
    <Modal dialogRef={dialogRef} title="How to play">
      <p>
        Every word of a Taylor Swift song is hidden, title included. Guess one
        word at a time.
      </p>
      <ul className="flex flex-col gap-3 list-disc pl-5">
        <li>
          <strong>Right word:</strong>{" "}
          {
            "it's revealed everywhere it appears. On easier settings, a close guess counts too."
          }
        </li>
        <li>
          <strong>Close in meaning:</strong> your guess shows in the blank as a
          hint. Its colour shows how close it is.
          <div className="flex items-center gap-2 mt-2 text-sm">
            far
            <HintStrip hintColours={hintColours} dimming={dimming} />
            close
          </div>
          <div inert className={EXAMPLES}>
            <ExampleWord text="far" hintPosition={0} />
            <ExampleWord text="medium" hintPosition={0.5} />
            <ExampleWord text="close" hintPosition={1} />
          </div>
        </li>
        <li>
          <strong>Your last guess:</strong> the words it revealed or hinted are
          marked.
          <div inert className={EXAMPLES}>
            <ExampleWord text="revealed" highlight="revealed" />
            <ExampleWord text="hinted" hintPosition={0.5} highlight="hinted" />
          </div>
        </li>
      </ul>
      <p>
        <strong>Uncover the whole title to win.</strong> The lyrics are your
        clues.
      </p>
      <p>
        <strong>Daily</strong> is one song a day, the same for everyone.{" "}
        <strong>Practice</strong> is for any other song.
      </p>
      <div className="flex flex-col items-start gap-3 border-t border-border pt-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={tutorial === "hide"}
            onChange={(e) => setTutorial(e.target.checked ? "hide" : "show")}
            className="size-4 accent-accent cursor-pointer"
          />
          Don&apos;t show this again
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="border-2 border-accent bg-accent text-accent-contrast rounded-[8px] px-3 py-1 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onChangeStyles}
            className="border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised"
          >
            Change styles
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default Tutorial;
