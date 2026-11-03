"use client";

import apiClient from "@/libs/apiClient";
import {
  GameStartResponse,
  GuessResponse,
  LayoutToken,
  WordState,
} from "@/libs/gameTypes";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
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

const THRESHOLD = 0.6;

async function fetchWordGuessResults(
  songId: number,
  guess: string,
): Promise<GuessResponse> {
  const response = await apiClient.get<GuessResponse>(`/game/guess/${songId}`, {
    params: { guess, threshold: THRESHOLD },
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
    if (current.similarity >= similarity) continue;
    words[token_id] = { ...current, closestGuess: results.guess, similarity };
  }

  for (const { token_id, content } of results.reveals) {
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
  songId,
  guess,
  setGameState,
  pastGuesses,
  setPastGuesses,
}: {
  songId: number;
  guess: string;
  setGameState: Dispatch<SetStateAction<GameState | null>>;
  pastGuesses: string[];
  setPastGuesses: Dispatch<SetStateAction<string[]>>;
}) {
  if (pastGuesses.includes(guess)) return;
  setPastGuesses((curr) => [...curr, guess]);

  const results = await fetchWordGuessResults(songId, guess);

  // Compare against the latest state, not the render that started this request,
  // so overlapping guesses can't overwrite a better similarity.
  setGameState((currGameState) =>
    currGameState ? applyGuessResults(currGameState, results) : null,
  );
}

const GameArea = () => {
  const [songId, setSongId] = useState(7);
  const [songIdInput, setSongIdInput] = useState(`${songId}`);

  const [pastGuesses, setPastGuesses] = useState<string[]>([]);

  const [songLayout, setSongLayout] = useState<GameStartResponse | null>(null);

  const [gameState, setGameState] = useState<GameState | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function initialiseGame() {
      setLoadError(null);
      try {
        const initialLayout = await fetchSong(songId);

        setSongLayout(initialLayout);
        setGameState(getInitialStateFromLayout(initialLayout));
        setPastGuesses([]);
      } catch {
        setLoadError(`Couldn't load song ${songId}.`);
      }
    }
    initialiseGame();
  }, [songId]);

  const songIdForm = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const requestedId = Number(songIdInput);
        if (Number.isInteger(requestedId) && requestedId > 0) {
          setSongId(requestedId);
        }
      }}
    >
      <fieldset>
        <legend>Song Id:</legend>
        <input
          value={songIdInput}
          onChange={(e) => setSongIdInput(e.target.value)}
        ></input>
      </fieldset>
      <button
        type="submit"
        className="border-2 bg-[#111] rounded-[8px] p-2 cursor-pointer"
      >
        Find new song
      </button>
    </form>
  );

  if (loadError) {
    return (
      <div>
        {songIdForm}
        <p>{loadError}</p>
      </div>
    );
  }

  if (!songLayout || !gameState) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      {songIdForm}
      <GuessInput
        className="sticky top-0"
        onSubmit={(guess) => {
          onWordGuess({
            songId,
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
