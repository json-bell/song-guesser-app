import { LayoutToken, WordState } from "@/libs/gameTypes";
import { getHighlights, GuessEffect } from "@/libs/guessResults";
import HiddenTokens from "../hidden-tokens/hidden-tokens";
import LastGuessSummary from "../last-guess-summary/last-guess-summary";

type SamplePart =
  | { text: string }
  | { word: string }
  | { len: number; hint?: [guess: string, similarity: number] };

// "You're on the phone with your girlfriend, she's upset", just after guessing "you". The line
// breaks as the song does. The similarities are roughly the API's real ones.
const SAMPLE: SamplePart[] = [
  { word: "You" },
  { text: "'" },
  { word: "re" },
  { word: "on" },
  { len: 3 },
  { word: "phone" },
  { len: 4, hint: ["on", 0.37] },
  { word: "your" },
  { len: 10, hint: ["friend", 0.67] },
  { text: ",\n" },
  { len: 3, hint: ["you", 0.33] },
  { text: "'" },
  { len: 1, hint: ["re", 0.36] },
  { len: 5, hint: ["sad", 0.5] },
];

// Wide enough to show every hint above, from far to close.
const HINT_RANGE = { hintAt: 0.3, revealAt: 0.7 };

// IDs are positions in SAMPLE: "You", "she" and "your".
const EFFECT: GuessEffect = {
  revealedIds: [0],
  hintedIds: [10],
  alreadyFoundIds: [7],
};

const TOKENS: LayoutToken[] = SAMPLE.map((part, index) =>
  "text" in part
    ? {
        token_id: index,
        token_type: "formatting",
        length: null,
        content: part.text,
      }
    : {
        token_id: index,
        token_type: "word",
        length: "word" in part ? part.word.length : part.len,
        content: null,
      },
);

function toWordState(part: Exclude<SamplePart, { text: string }>): WordState {
  if ("word" in part)
    return {
      len: part.word.length,
      guessIsCorrect: true,
      closestGuess: part.word,
      similarity: 1,
      foundBy: part.word,
    };
  const [guess, similarity] = part.hint ?? [null, 0];
  return {
    len: part.len,
    guessIsCorrect: false,
    closestGuess: guess,
    similarity,
    foundBy: null,
  };
}

const WORDS: Record<number, WordState> = Object.fromEntries(
  SAMPLE.flatMap((part, index) =>
    "text" in part ? [] : [[index, toWordState(part)]],
  ),
);

// Rendered by the game's own components, so it always matches the board. Inert: its words are
// buttons in the game, but there's nothing to do with them here.
const SettingsSample = () => (
  <div
    inert
    className="border-2 border-border bg-bg rounded-[8px] px-3 py-2 flex flex-col gap-1"
  >
    <HiddenTokens
      tokens={TOKENS}
      words={WORDS}
      highlights={getHighlights(EFFECT)}
      hintRange={HINT_RANGE}
    />
    <LastGuessSummary pieces={["you"]} effect={EFFECT} />
  </div>
);

export default SettingsSample;
