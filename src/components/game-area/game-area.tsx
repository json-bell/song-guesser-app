"use client";

import apiClient from "@/libs/apiClient";
import {
  DEFAULT_DIFFICULTY,
  Difficulty,
  GameConfig,
  GameStartResponse,
  GuessResponse,
  LayoutToken,
  WordState,
} from "@/libs/gameTypes";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import GameSetup from "../game-setup/game-setup";
import GuessInput from "../guess-input/guess-input";
import HiddenTokens from "../hidden-tokens/hidden-tokens";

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

async function onWordGuess({
  config,
  guess,
  setGameState,
  pastGuesses,
  setPastGuesses,
}: {
  config: GameConfig;
  guess: string;
  setGameState: Dispatch<SetStateAction<GameState | null>>;
  pastGuesses: string[];
  setPastGuesses: Dispatch<SetStateAction<string[]>>;
}) {
  if (pastGuesses.includes(guess)) return;
  setPastGuesses((curr) => [...curr, guess]);

  const results = await fetchWordGuessResults(config, guess);

  // Compare against the latest state, not the render that started this request,
  // so overlapping guesses can't overwrite a better similarity.
  setGameState((currGameState) =>
    currGameState ? applyGuessResults(currGameState, results) : null,
  );
}

function describeDifficulty(difficulty: Difficulty): string {
  const format = (value: number) => value.toFixed(2);
  return (
    `lyrics hint ≥ ${format(difficulty.threshold)}, reveal ≥ ${format(difficulty.reveal_threshold)} · ` +
    `title hint ≥ ${format(difficulty.title_threshold)}, reveal ≥ ${format(difficulty.title_reveal_threshold)}`
  );
}

const GameArea = () => {
  // null while choosing the song and difficulty; fixed for the whole game once set.
  const [config, setConfig] = useState<GameConfig | null>(null);
  const [lastConfig, setLastConfig] = useState<GameConfig>({
    songId: 7,
    difficulty: DEFAULT_DIFFICULTY,
  });

  const [pastGuesses, setPastGuesses] = useState<string[]>([]);

  const [songLayout, setSongLayout] = useState<GameStartResponse | null>(null);

  const [gameState, setGameState] = useState<GameState | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!config) return;
    // Ignore a load that finishes after a newer game has started.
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

  function startGame(newConfig: GameConfig) {
    setSongLayout(null);
    setGameState(null);
    setPastGuesses([]);
    setLoadError(null);
    setLastConfig(newConfig);
    setConfig(newConfig);
  }

  if (!config) {
    return <GameSetup initialConfig={lastConfig} onStart={startGame} />;
  }

  const gameHeader = (
    <div className="flex gap-4 items-center">
      <span>
        Song {config.songId} · {describeDifficulty(config.difficulty)}
      </span>
      <button
        onClick={() => setConfig(null)}
        className="border-2 bg-[#111] rounded-[8px] p-2 cursor-pointer"
      >
        New game
      </button>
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

  return (
    <div>
      {gameHeader}
      <GuessInput
        className="sticky top-0"
        onSubmit={(guess) => {
          onWordGuess({
            config,
            guess,
            setGameState,
            pastGuesses,
            setPastGuesses,
          });
        }}
      />
      <fieldset className="border-2 border-[#fff] bg-[#111] p-[8px] rounded-[8px]">
        <legend>Past guesses ({pastGuesses.length}):</legend>
        <ul>
          {pastGuesses.map((guess) => (
            <li key={guess}>{guess}</li>
          ))}
        </ul>
      </fieldset>
      <HiddenTokens
        tokens={songLayout.title_tokens}
        words={gameState.words}
        className="text-2xl font-bold my-4"
      />
      <HiddenTokens tokens={songLayout.tokens} words={gameState.words} />
    </div>
  );
};

export default GameArea;
