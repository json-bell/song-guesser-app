"use client";

import apiClient from "@/libs/apiClient";
import {
  describeFailedPiece,
  describeSongFailure,
  toRequestFailure,
} from "@/libs/apiErrors";
import { describeDifficulty } from "@/libs/difficulty";
import { parseGuess } from "@/libs/guess";
import {
  getGuessEffect,
  getHighlights,
  replayGuesses,
} from "@/libs/guessResults";
import { newGameUrl } from "@/libs/gameConfig";
import { getGameStats } from "@/libs/gameStats";
import {
  GameConfig,
  GameStartResponse,
  GuessResponse,
  LayoutToken,
  WordState,
} from "@/libs/gameTypes";
import { fetchSong } from "@/libs/songs";
import Link from "next/link";
import {
  Dispatch,
  RefObject,
  SetStateAction,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import GuessInput from "../guess-input/guess-input";
import HiddenTokens from "../hidden-tokens/hidden-tokens";
import Loading from "../loading/loading";
import LastGuessSummary from "../last-guess-summary/last-guess-summary";
import PastGuesses from "../past-guesses/past-guesses";
import WinBanner from "../win-banner/win-banner";
import WinModal from "../win-modal/win-modal";

function getBlankWords(layout: GameStartResponse): Record<number, WordState> {
  // Title and lyric token ids never collide, so both share one state map.
  const allTokens: LayoutToken[] = [...layout.title_tokens, ...layout.tokens];
  return Object.fromEntries(
    allTokens
      .filter((token) => token.token_type === "word")
      .map(({ length, token_id }): [number, WordState] => [
        token_id,
        {
          closestGuess: null,
          len: length,
          similarity: -1,
          guessIsCorrect: false,
          foundBy: null,
        },
      ]),
  );
}

async function fetchWordGuessResults(
  { songId, difficulty }: GameConfig,
  guess: string,
): Promise<GuessResponse> {
  const response = await apiClient.get<GuessResponse>(`/game/guess/${songId}`, {
    params: { guess, ...difficulty },
  });
  return response.data;
}

// A typed guess becomes one request per new piece (`can't` → `can`, `'t`), sent together.
// It only counts if every piece succeeds: otherwise nothing is applied or recorded. Repeating
// a guess sends nothing, and shows what it accounts for now.
async function onWordGuess({
  config,
  typed,
  responses,
  setResponses,
  setShownGuess,
  piecesInFlight,
  setGuessError,
  setGuessesInFlight,
}: {
  config: GameConfig;
  typed: string;
  responses: GuessResponse[];
  setResponses: Dispatch<SetStateAction<GuessResponse[]>>;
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
  const isPast = (piece: string) =>
    responses.some((response) => response.guess === piece);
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
      pieces.map((piece) => fetchWordGuessResults(config, piece)),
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
    setResponses((curr) => [...curr, ...results]);
    setShownGuess(allPieces);
  } finally {
    pieces.forEach((piece) => piecesInFlight.current.delete(piece));
    setGuessesInFlight((count) => count - 1);
  }
}

type GameAreaProps = {
  // From the URL, and fixed for the whole game.
  config: GameConfig;
};

const GameArea = ({ config }: GameAreaProps) => {
  const [songLayout, setSongLayout] = useState<GameStartResponse | null>(null);

  // Every guess's response, in order. The board is worked out from these.
  const [responses, setResponses] = useState<GuessResponse[]>([]);

  // The pieces of the guess to summarise and outline: the latest, or a repeated one.
  const [shownGuess, setShownGuess] = useState<string[]>([]);

  const words = useMemo(
    () =>
      songLayout ? replayGuesses(getBlankWords(songLayout), responses) : {},
    [songLayout, responses],
  );

  const [loadError, setLoadError] = useState<string | null>(null);

  const [guessError, setGuessError] = useState<string | null>(null);

  const piecesInFlight = useRef<Set<string>>(new Set());
  // Typed guesses still waiting for the API, to show a loading state meanwhile.
  const [guessesInFlight, setGuessesInFlight] = useState(0);

  useEffect(() => {
    // Ignore a load that finishes after this game has been left.
    let isStale = false;
    async function initialiseGame(songId: number) {
      try {
        const initialLayout = await fetchSong(songId);
        if (isStale) return;

        setSongLayout(initialLayout);
      } catch (reason) {
        if (!isStale)
          setLoadError(describeSongFailure(songId, toRequestFailure(reason)));
      }
    }
    initialiseGame(config.songId);
    return () => {
      isStale = true;
    };
  }, [config]);

  const gameHeader = (
    <div className="flex gap-4 items-center">
      <span>
        Song {config.songId} · Difficulty:{" "}
        {describeDifficulty(config.difficulty)}
      </span>
      <Link
        href={newGameUrl(config.difficulty)}
        className="border-2 border-border bg-surface rounded-[8px] p-2 cursor-pointer"
      >
        New game
      </Link>
    </div>
  );

  if (loadError) {
    return (
      <div>
        {gameHeader}
        <p>{loadError}</p>
      </div>
    );
  }

  if (!songLayout) {
    return <Loading label="Loading song" />;
  }

  const stats = getGameStats(
    songLayout.title_tokens,
    songLayout.tokens,
    words,
    responses,
  );
  const { guessesToWin } = stats;

  const shownEffect = getGuessEffect(
    words,
    responses.filter((response) => shownGuess.includes(response.guess)),
  );
  const highlights = getHighlights(shownEffect);

  return (
    <div>
      {gameHeader}
      {guessesToWin !== null && (
        <>
          <WinBanner guessesToWin={guessesToWin} stats={stats} />
          <WinModal
            guessesToWin={guessesToWin}
            stats={stats}
            newGameHref={newGameUrl(config.difficulty)}
          />
        </>
      )}
      <GuessInput
        isDisabled={guessesInFlight > 0}
        className="sticky top-0 z-10 my-2 border-2 border-border bg-surface p-[8px] rounded-[8px]"
        onSubmit={(typed) => {
          onWordGuess({
            config,
            typed,
            responses,
            setResponses,
            setShownGuess,
            piecesInFlight,
            setGuessError,
            setGuessesInFlight,
          });
        }}
      >
        {guessesInFlight > 0 && <Loading label="Checking" />}
        {shownGuess.length > 0 && (
          <LastGuessSummary pieces={shownGuess} effect={shownEffect} />
        )}
        {/* Inside the sticky form, so feedback stays visible while scrolled. */}
        {guessError && <p className="basis-full text-danger">{guessError}</p>}
      </GuessInput>
      <PastGuesses responses={responses} words={words} />
      <HiddenTokens
        as="h1"
        tokens={songLayout.title_tokens}
        words={words}
        highlights={highlights}
        hintRange={{
          hintAt: config.difficulty.title_threshold,
          revealAt: config.difficulty.title_reveal_threshold,
        }}
        className="text-3xl font-bold mt-8 mb-6"
      />
      <HiddenTokens
        tokens={songLayout.tokens}
        words={words}
        highlights={highlights}
        hintRange={{
          hintAt: config.difficulty.threshold,
          revealAt: config.difficulty.reveal_threshold,
        }}
      />
    </div>
  );
};

export default GameArea;
