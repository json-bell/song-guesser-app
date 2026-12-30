import { GameStartResponse, Difficulty, WordState } from "@/libs/gameTypes";
import { Highlight } from "@/libs/guessResults";
import HiddenTokens from "../hidden-tokens/hidden-tokens";

type GameBoardProps = {
  song: GameStartResponse;
  difficulty: Difficulty;
  words: Record<number, WordState>;
  highlights: Record<number, Highlight>;
};

const GameBoard = ({ song, difficulty, words, highlights }: GameBoardProps) => (
  <>
    <HiddenTokens
      as="h1"
      tokens={song.title_tokens}
      words={words}
      highlights={highlights}
      hintRange={{
        hintAt: difficulty.title_threshold,
        revealAt: difficulty.title_reveal_threshold,
      }}
      className="text-3xl font-bold mt-8 mb-6 pb-4 border-b border-border"
    />
    <HiddenTokens
      tokens={song.tokens}
      words={words}
      highlights={highlights}
      hintRange={{
        hintAt: difficulty.threshold,
        revealAt: difficulty.reveal_threshold,
      }}
    />
  </>
);

export default GameBoard;
