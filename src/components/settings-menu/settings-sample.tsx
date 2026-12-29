import { LayoutToken, WordState } from "@/libs/gameTypes";
import { getHighlights, GuessEffect } from "@/libs/guessResults";
import GuessCounts from "../guess-counts/guess-counts";
import HiddenTokens from "../hidden-tokens/hidden-tokens";

type SampleWord = { word: string } | { len: number; hint?: [string, number] };

// Made up, not a lyric. A hint is its guess and how close it is, from 0 to 1.
const SAMPLE: SampleWord[] = [
  { word: "The" },
  { word: "cat" },
  { len: 5 },
  { word: "by" },
  { word: "the" },
  { len: 4, hint: ["hot", 0.95] },
  { len: 6, hint: ["door", 0.65] },
  { word: "and" },
  { len: 7, hint: ["thought", 0.35] },
  { word: "of" },
  { len: 4, hint: ["boat", 0] },
];

const EFFECT: GuessEffect = {
  revealedIds: [0, 4],
  hintedIds: [5, 8],
  alreadyFoundIds: [1],
};

const TOKENS: LayoutToken[] = SAMPLE.map((sample, index) => ({
  token_id: index,
  token_type: "word",
  length: "word" in sample ? sample.word.length : sample.len,
  content: null,
}));

const WORDS: Record<number, WordState> = Object.fromEntries(
  SAMPLE.map((sample, index) => {
    const isRevealed = "word" in sample;
    const [guess, similarity] = isRevealed
      ? [sample.word, 1]
      : (sample.hint ?? [null, 0]);
    const word: WordState = {
      len: isRevealed ? sample.word.length : sample.len,
      guessIsCorrect: isRevealed,
      closestGuess: guess,
      similarity,
      foundBy: guess,
    };
    return [index, word];
  }),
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
      hintRange={{ hintAt: 0, revealAt: 1 }}
    />
    <p>
      <GuessCounts effect={EFFECT} />
    </p>
  </div>
);

export default SettingsSample;
