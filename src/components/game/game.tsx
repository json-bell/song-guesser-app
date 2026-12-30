"use client";

import { describeFailedPiece, toRequestFailure } from "@/libs/apiErrors";
import { newGameUrl } from "@/libs/gameConfig";
import { getGameProgress, getGameStats } from "@/libs/gameStats";
import { GameConfig, GameStartResponse, GuessResponse } from "@/libs/gameTypes";
import { parseGuess } from "@/libs/guess";
import {
  getBlankWords,
  getGuessEffect,
  getHighlights,
  inOrder,
  replayGuesses,
} from "@/libs/guessResults";
import { SavedGame, saveProgress } from "@/libs/savedGames";
import { fetchGuess } from "@/libs/songs";
import {
  Dispatch,
  RefObject,
  SetStateAction,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import GameBoard from "../game-board/game-board";
import GuessInput from "../guess-input/guess-input";
import LastGuessSummary from "../last-guess-summary/last-guess-summary";
import Loading from "../loading/loading";
import PastGuesses from "../past-guesses/past-guesses";
import WinBanner from "../win-banner/win-banner";
import WinModal from "../win-modal/win-modal";
import SavedGuessesStatus from "./saved-guesses-status";
import { useSavedGuesses } from "./use-saved-guesses";

// A typed guess becomes one request per new piece (`can't` → `can`, `'t`), sent together.
// It only counts if every piece succeeds: otherwise nothing is applied or recorded. Repeating
// a guess sends nothing, and shows what it accounts for now.
async function onWordGuess({
  config,
  typed,
  guesses,
  onGuessed,
  setShownGuess,
  piecesInFlight,
  setGuessError,
  setGuessesInFlight,
}: {
  config: GameConfig;
  typed: string;
  // Everything guessed so far, including any still waiting for a response.
  guesses: string[];
  onGuessed: (responses: GuessResponse[]) => void;
  setShownGuess: Dispatch<SetStateAction<string[]>>;
  piecesInFlight: RefObject<Set<string>>;
  setGuessesInFlight: Dispatch<SetStateAction<number>>;
  setGuessError: Dispatch<SetStateAction<string | null>>;
}) {
  const parsed = parseGuess(typed);
  if (parsed.kind === "empty") return;
  if (parsed.kind === "invalid") {
    setGuessError(
      `"${typed.trim()}" isn't a valid guess: use one word made of letters, numbers and apostrophes.`,
    );
    return;
  }

  const allPieces = [...new Set(parsed.pieces)];
  const isPast = (piece: string) => guesses.includes(piece);
  const pieces = allPieces.filter(
    (piece) => !isPast(piece) && !piecesInFlight.current.has(piece),
  );
  if (pieces.length === 0) {
    if (allPieces.every(isPast)) setShownGuess(allPieces);
    setGuessError("Already guessed.");
    return;
  }

  pieces.forEach((piece) => piecesInFlight.current.add(piece));
  setGuessesInFlight((count) => count + 1);
  setGuessError(null);
  try {
    const settled = await Promise.allSettled(
      pieces.map((piece) => fetchGuess(config, piece)),
    );

    const failures = settled.flatMap((outcome, index) =>
      outcome.status === "rejected"
        ? [describeFailedPiece(pieces[index], toRequestFailure(outcome.reason))]
        : [],
    );
    if (failures.length > 0) {
      setGuessError(failures.join(" "));
      return;
    }

    const results = settled.flatMap((outcome) =>
      outcome.status === "fulfilled" ? [outcome.value] : [],
    );
    onGuessed(results);
    setShownGuess(allPieces);
  } finally {
    pieces.forEach((piece) => piecesInFlight.current.delete(piece));
    setGuessesInFlight((count) => count - 1);
  }
}

type GameProps = {
  song: GameStartResponse;
  // As it was when the game was opened. Key this component by its id.
  savedGame: SavedGame;
};

// One attempt at a song: guessing, and saving each guess.
const Game = ({ song, savedGame }: GameProps) => {
  // Every guess in order, and the responses so far. A saved guess has none until it's been sent
  // again. The board is worked out from both.
  const [guesses, setGuesses] = useState(savedGame.guesses);
  const [responses, setResponses] = useState<
    ReadonlyMap<string, GuessResponse>
  >(new Map());

  // The pieces of the guess to summarise and outline: the latest, or a repeated one.
  const [shownGuess, setShownGuess] = useState(savedGame.guesses.slice(-1));

  const addResponses = (arrived: GuessResponse[]) =>
    setResponses(
      (curr) =>
        new Map([
          ...curr,
          ...arrived.map((response) => [response.guess, response] as const),
        ]),
    );

  const savedGuesses = useSavedGuesses(
    savedGame,
    savedGame.guesses,
    addResponses,
  );
  const { rejections, failures } = savedGuesses;
  const missingCount = guesses.filter(
    (guess) => !responses.has(guess) && !rejections.has(guess),
  ).length;

  const words = useMemo(
    () => replayGuesses(getBlankWords(song), inOrder(guesses, responses)),
    [song, guesses, responses],
  );

  const [guessError, setGuessError] = useState<string | null>(null);
  const piecesInFlight = useRef<Set<string>>(new Set());
  // Typed guesses still waiting for the API, to show a loading state meanwhile.
  const [guessesInFlight, setGuessesInFlight] = useState(0);

  useEffect(() => {
    // Until a resumed game has loaded, its saved counts are better than these.
    const hasNewGuess = guesses.length > savedGame.guesses.length;
    if (guesses.length === 0 || (missingCount > 0 && !hasNewGuess)) return;
    saveProgress(savedGame, guesses, getGameProgress(song, guesses, responses));
  }, [savedGame, song, guesses, responses, missingCount]);

  const stats = getGameStats(song, words, guesses, responses);
  const { guessesToWin } = stats;

  const shownResponses = inOrder(shownGuess, responses);
  const shownEffect = getGuessEffect(words, shownResponses);

  return (
    <>
      {guessesToWin !== null && (
        <>
          <WinBanner guessesToWin={guessesToWin} stats={stats} />
          {/* Only for a win just now, not one that was resumed. */}
          {guessesToWin > savedGame.guesses.length && (
            <WinModal
              guessesToWin={guessesToWin}
              stats={stats}
              newGameHref={newGameUrl(savedGame.difficulty)}
            />
          )}
        </>
      )}
      <GuessInput
        isDisabled={guessesInFlight > 0}
        className="my-2 border-2 border-border bg-surface p-[8px] rounded-[8px]"
        onSubmit={(typed) => {
          onWordGuess({
            config: savedGame,
            typed,
            guesses,
            onGuessed: (arrived) => {
              addResponses(arrived);
              setGuesses((curr) => [
                ...curr,
                ...arrived.map((response) => response.guess),
              ]);
            },
            setShownGuess,
            piecesInFlight,
            setGuessError,
            setGuessesInFlight,
          });
        }}
      >
        {guessesInFlight > 0 && <Loading label="Checking" />}
        {shownResponses.length > 0 && (
          <LastGuessSummary pieces={shownGuess} effect={shownEffect} />
        )}
        {/* Inside the form, so feedback stays visible while it's pinned. */}
        {guessError && <p className="basis-full text-danger">{guessError}</p>}
      </GuessInput>
      <SavedGuessesStatus missingCount={missingCount} status={savedGuesses} />
      <PastGuesses
        guesses={guesses}
        responses={responses}
        rejections={rejections}
        describeMissing={(guess) =>
          savedGuesses.isSending
            ? "loading…"
            : `couldn't be loaded (${failures.get(guess) ?? "no response"})`
        }
        words={words}
      />
      <GameBoard
        song={song}
        difficulty={savedGame.difficulty}
        words={words}
        highlights={getHighlights(shownEffect)}
      />
    </>
  );
};

export default Game;
