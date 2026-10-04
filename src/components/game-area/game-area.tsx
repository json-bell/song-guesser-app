"use client";

import apiClient from "@/libs/apiClient";
import { Dispatch, Fragment, SetStateAction, useEffect, useState } from "react";
import GuessInput from "../guess-input/guess-input";

type WordState = {
  len: number;
  guessIsCorrect: boolean;
  closestGuess: null | string;
  similarity: null | number;
};

type Token =
  | {
      tokenId: number;
      type: "word";
      len: number;
    }
  | {
      tokenId: number;
      type: "formatting";
      text: string;
    };

type TitleToken = {
  tokenId: number;
  type: "titleWord";
  len: number;
};

type SongLayout = {
  songId: number;
  titleTokens: TitleToken[];
  tokens: Token[];
};

type GameState = {
  words: Record<number, WordState>;
  title: Record<number, WordState>;
};

async function fetchSong(songId: number): Promise<SongLayout> {
  const response = await apiClient.get<SongLayout>(`/start?songId=${songId}`);
  return response.data;
}

function getInitialStateFromLayout(layout: SongLayout): GameState {
  return {
    title: Object.fromEntries(
      layout.titleTokens.map((token): [number, WordState] => [
        token.tokenId,
        {
          closestGuess: null,
          len: token.len,
          similarity: -1,
          guessIsCorrect: false,
        },
      ]),
    ),
    words: Object.fromEntries(
      layout.tokens
        .filter((token) => token.type === "word")
        .map(({ len, tokenId }): [number, WordState] => [
          tokenId,
          {
            closestGuess: null,
            len,
            similarity: -1,
            guessIsCorrect: false,
          },
        ]),
    ),
  };
}

const THRESHOLD = 0.6;

type GuessResponse = {
  similarities: { token_id: number; value: number; guess: string }[];
  correct: { token_id: number; text: string; guess: string }[];
};
async function fetchWordGuessResults(
  songId: number,
  guess: string,
): Promise<GuessResponse> {
  const response = await apiClient.get<GuessResponse>(
    `/guess?songId=${songId}&guess=${guess}&threshold=${THRESHOLD}`,
  );
  return response.data;
}

async function onWordGuess({
  songId,
  guess,
  gameState,
  setGameState,
  pastGuesses,
  setPastGuesses,
}: {
  songId: number;
  guess: string;
  gameState: GameState;
  setGameState: Dispatch<SetStateAction<GameState | null>>;
  pastGuesses: string[];
  setPastGuesses: Dispatch<SetStateAction<string[]>>;
}) {
  if (pastGuesses.includes(guess)) return;
  setPastGuesses((curr) => [...curr, guess]);

  const results = await fetchWordGuessResults(songId, guess);

  const updates: (WordState & { tokenId: number })[] = [];
  for (const similarityRes of results.similarities) {
    const tokenId = similarityRes.token_id;
    const currWordState = gameState.words[tokenId];
    if (
      currWordState.similarity &&
      currWordState.similarity >= similarityRes.value
    ) {
      continue;
    }

    // else better similarity - update
    updates.push({
      tokenId,
      closestGuess: guess,
      similarity: similarityRes.value,
      guessIsCorrect: false,
      len: currWordState.len,
    });
  }

  for (const reveal of results.correct) {
    const tokenId = reveal.token_id;
    const currWordState = gameState.words[tokenId];
    updates.push({
      tokenId,
      closestGuess: reveal.text,
      similarity: 1,
      guessIsCorrect: true,
      len: currWordState.len,
    });
  }

  if (updates.length !== 0) {
    setGameState((currGameState) => {
      if (!currGameState) return null;

      const newWords = { ...currGameState.words };
      const newGameState: GameState = {
        ...currGameState,
        words: newWords,
      };
      for (const { tokenId, ...newWordState } of updates) {
        newWords[tokenId] = newWordState;
      }

      return newGameState;
    });
  }
}

const GameArea = () => {
  const [songId, setSongId] = useState(7);
  const [songIdInput, setSongIdInput] = useState(`${songId}`);

  const [pastGuesses, setPastGuesses] = useState<string[]>([]);

  const [songLayout, setSongLayout] = useState<SongLayout | null>(null);

  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    async function initialiseGame() {
      const initialLayout = await fetchSong(songId);

      setSongLayout(initialLayout);

      const initialGameState = getInitialStateFromLayout(initialLayout);
      setGameState(initialGameState);
    }
    initialiseGame();
  }, [songId]);

  if (!songLayout || !gameState) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSongId(Number(songIdInput) ?? 0);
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
      <GuessInput
        className="sticky top-0"
        onSubmit={(guess) => {
          onWordGuess({
            songId,
            gameState,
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
      <div>
        {songLayout.titleTokens.map(({ len, tokenId }, index) => {
          const prefix = index === 0 ? "" : " ";
          const titleWord = gameState.title[tokenId];
          if (titleWord.similarity === 1) return titleWord.closestGuess;
          return <span key={tokenId}>{`${prefix}<${len}>`}</span>;
        })}
      </div>
      <div style={{ whiteSpace: "pre-wrap" }} className="font-mono">
        {songLayout.tokens.map((token, index) => {
          if (token.type === "formatting") {
            return token.text;
          }
          const prefix =
            index !== 0 && songLayout.tokens[index - 1].type === "word"
              ? " "
              : "";
          const word = gameState.words[token.tokenId];
          return (
            <Fragment key={token.tokenId}>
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
