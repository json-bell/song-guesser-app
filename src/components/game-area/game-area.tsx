"use client";

import apiClient from "@/libs/apiClient";
import { parseGuess } from "@/libs/guess";
import { newGameUrl } from "@/libs/gameConfig";
import { getGameStats } from "@/libs/gameStats";
import {
  Difficulty,
  GameConfig,
  GameStartResponse,
  GuessResponse,
  LayoutToken,
  WordState,
} from "@/libs/gameTypes";
import { isAxiosError } from "axios";
import Link from "next/link";
import {
  Dispatch,
  RefObject,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import GuessInput from "../guess-input/guess-input";
import HiddenTokens from "../hidden-tokens/hidden-tokens";
import WinBanner from "../win-banner/win-banner";

type GameState = {
  words: Record<number, WordState>;
};

async function fetchSong(songId: number): Promise<GameStartResponse> {
  const response = await apiClient.get<GameStartResponse>(
    `/game/start/${songId}`,
  );
  return response.data;
}

function getInitialStateFromLayout(layout: GameStartResponse): GameState {
  // Title and lyric token ids never collide, so both share one state map.
  const allTokens: LayoutToken[] = [...layout.title_tokens, ...layout.tokens];
  return {
    words: Object.fromEntries(
      allTokens
        .filter((token) => token.token_type === "word")
        .map(({ length, token_id }): [number, WordState] => [
          token_id,
          {
            closestGuess: null,
            len: length,
            similarity: -1,
            guessIsCorrect: false,
          },
        ]),
    ),
  };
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

function applyGuessResults(
  gameState: GameState,
  results: GuessResponse,
): GameState {
  const words = { ...gameState.words };

  // The API doesn't deduplicate across guesses, so keep the best per token.
  for (const { token_id, similarity } of results.similarities) {
    const current = words[token_id];
    // Unknown ids are from a guess sent during a previous game.
    if (!current || current.similarity >= similarity) continue;
    words[token_id] = { ...current, closestGuess: results.guess, similarity };
  }

  for (const { token_id, content } of results.reveals) {
    if (!words[token_id]) continue;
    words[token_id] = {
      ...words[token_id],
      closestGuess: content,
      similarity: 1,
      guessIsCorrect: true,
    };
  }

  return { ...gameState, words };
}

function describeFailedPiece(piece: string, reason: unknown): string {
  return isAxiosError(reason) && reason.response?.status === 422
    ? `"${piece}" is not a word we recognise.`
    : `"${piece}" couldn't be checked.`;
}

// A typed guess becomes one request per new piece (`can't` → `can`, `'t`), sent together.
// It only counts if every piece succeeds: otherwise nothing is applied or recorded.
async function onWordGuess({
  config,
  typed,
  setGameState,
  pastGuesses,
  setPastGuesses,
  piecesInFlight,
  setGuessError,
}: {
  config: GameConfig;
  typed: string;
  setGameState: Dispatch<SetStateAction<GameState | null>>;
  pastGuesses: string[];
  setPastGuesses: Dispatch<SetStateAction<string[]>>;
  piecesInFlight: RefObject<Set<string>>;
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

  const pieces = [...new Set(parsed.pieces)].filter(
    (piece) =>
      !pastGuesses.includes(piece) && !piecesInFlight.current.has(piece),
  );
  if (pieces.length === 0) {
    setGuessError("Already guessed.");
    return;
  }

  pieces.forEach((piece) => piecesInFlight.current.add(piece));
  setGuessError(null);
  try {
    const settled = await Promise.allSettled(
      pieces.map((piece) => fetchWordGuessResults(config, piece)),
    );

    const failures = settled.flatMap((outcome, index) =>
      outcome.status === "rejected"
        ? [describeFailedPiece(pieces[index], outcome.reason)]
        : [],
    );
    if (failures.length > 0) {
      setGuessError(failures.join(" "));
      return;
    }

    const results = settled.flatMap((outcome) =>
      outcome.status === "fulfilled" ? [outcome.value] : [],
    );
    setPastGuesses((curr) => [...curr, ...pieces]);
    // Compare against the latest state, not the render that started this request,
    // so overlapping guesses can't overwrite a better similarity.
    setGameState((currGameState) =>
      currGameState ? results.reduce(applyGuessResults, currGameState) : null,
    );
  } finally {
    pieces.forEach((piece) => piecesInFlight.current.delete(piece));
  }
}

function describeDifficulty(difficulty: Difficulty): string {
  const format = (value: number) => value.toFixed(2);
  return (
    `lyrics hint ≥ ${format(difficulty.threshold)}, reveal ≥ ${format(difficulty.reveal_threshold)} · ` +
    `title hint ≥ ${format(difficulty.title_threshold)}, reveal ≥ ${format(difficulty.title_reveal_threshold)}`
  );
}

type GameAreaProps = {
  // From the URL, and fixed for the whole game.
  config: GameConfig;
};

const GameArea = ({ config }: GameAreaProps) => {
  const [pastGuesses, setPastGuesses] = useState<string[]>([]);

  const [songLayout, setSongLayout] = useState<GameStartResponse | null>(null);

  const [gameState, setGameState] = useState<GameState | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);

  const [guessError, setGuessError] = useState<string | null>(null);

  const piecesInFlight = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Ignore a load that finishes after this game has been left.
    let isStale = false;
    async function initialiseGame(songId: number) {
      try {
        const initialLayout = await fetchSong(songId);
        if (isStale) return;

        setSongLayout(initialLayout);
        setGameState(getInitialStateFromLayout(initialLayout));
      } catch {
        if (!isStale) setLoadError(`Couldn't load song ${songId}.`);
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
        Song {config.songId} · {describeDifficulty(config.difficulty)}
      </span>
      <Link
        href={newGameUrl(config)}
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

  if (!songLayout || !gameState) {
    return <div>Loading...</div>;
  }

  const stats = getGameStats(
    songLayout.title_tokens,
    songLayout.tokens,
    gameState.words,
    pastGuesses.length,
  );

  return (
    <div>
      {gameHeader}
      {stats.hasWon && <WinBanner stats={stats} />}
      <GuessInput
        className="sticky top-0"
        onSubmit={(typed) => {
          onWordGuess({
            config,
            typed,
            setGameState,
            pastGuesses,
            setPastGuesses,
            piecesInFlight,
            setGuessError,
          });
        }}
      />
      {guessError && <p className="text-danger">{guessError}</p>}
      <fieldset className="border-2 border-border bg-surface p-[8px] rounded-[8px]">
        <legend>Past guesses ({pastGuesses.length}):</legend>
        <ul>
          {pastGuesses.map((guess) => (
            <li key={guess}>{guess}</li>
          ))}
        </ul>
      </fieldset>
      <HiddenTokens
        as="h1"
        tokens={songLayout.title_tokens}
        words={gameState.words}
        className="text-3xl font-bold leading-relaxed mt-8 mb-6"
      />
      <HiddenTokens
        tokens={songLayout.tokens}
        words={gameState.words}
        className="leading-loose"
      />
    </div>
  );
};

export default GameArea;
