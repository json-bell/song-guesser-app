"use client";

import apiClient from "@/libs/apiClient";
import { Dispatch, Fragment, SetStateAction, useEffect, useState } from "react";
import GuessInput from "../guess-input/guess-input";

// Response types mirror ../song-guesser-api/docs/api-contract.md exactly.
type LayoutToken =
  | { token_id: number; token_type: "word"; length: number; content: null }
  | {
      token_id: number;
      token_type: "formatting";
      length: null;
      content: string;
    };

type GameStartResponse = {
  song_id: number;
  title: string;
  tokens: LayoutToken[];
};

type GuessResponse = {
  guess: string;
  similarities: { token_id: number; similarity: number }[];
  reveals: { token_id: number; content: string }[];
};

type WordState = {
  len: number;
  guessIsCorrect: boolean;
  closestGuess: null | string;
  similarity: number;
};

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
  return {
    words: Object.fromEntries(
      layout.tokens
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
      <div style={{ whiteSpace: "pre-wrap" }} className="font-mono">
        {songLayout.tokens.map((token, index) => {
          if (token.token_type === "formatting") {
            return token.content;
          }
          const prefix =
            index !== 0 && songLayout.tokens[index - 1].token_type === "word"
              ? " "
              : "";
          const word = gameState.words[token.token_id];
          return (
            <Fragment key={token.token_id}>
              {prefix}
              <button
                className={
                  word.guessIsCorrect
                    ? ""
                    : "relative bg-[#444] p-[1px] rounded-[4px] group"
                }
              >
                {word.closestGuess || "_".repeat(word.len)}
                {!word.guessIsCorrect && (
                  <span
                    className={
                      "text-center absolute inset-0 bg-[#222] rounded-[4px] " +
                      "opacity-0 transition-opacity ease-in-out duration-3000 " +
                      "group-hover:opacity-100 group-active:opacity-100 group-hover:duration-100 group-active:duration-0"
                    }
                  >
                    {/* {word.closestGuess &&
                      word.similarity &&
                      Math.floor(word.similarity * 100) / 100} */}
                    {word.len}
                  </span>
                )}
              </button>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default GameArea;
