"use client";

import { useEffect, useState } from "react";

type WordState = {
  len: number;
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
  return {
    songId: 170,
    titleTokens: [
      { tokenId: 0, len: 3, type: "titleWord" }, // How
      { tokenId: 1, len: 3, type: "titleWord" }, // Are
      { tokenId: 2, len: 3, type: "titleWord" }, // You
      // { tokenId: 3, type: "formatting", text: "*" }, // Formatting in the title?
    ],
    tokens: [
      { tokenId: 0, type: "word", len: 3 }, // How
      { tokenId: 1, type: "word", len: 3 }, // are
      { tokenId: 2, type: "word", len: 3 }, // you
      { tokenId: 3, type: "word", len: 5 }, // today
      { tokenId: 4, type: "formatting", text: "?\n" },
      { tokenId: 5, type: "word", len: 2 }, // I'm
      { tokenId: 6, type: "word", len: 5 }, // doing
      { tokenId: 7, type: "word", len: 4 }, // just
      { tokenId: 8, type: "word", len: 4 }, // fine
    ],
  };
}

function getInitialStateFromLayout(layout: SongLayout): GameState {
  return {
    title: Object.fromEntries(
      layout.titleTokens.map((token): [number, WordState] => [
        token.tokenId,
        { closestGuess: null, len: token.len, similarity: -1 },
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
          },
        ]),
    ),
  };
}

async function fetchWordGuessResults(
  songId: number,
  guess: string,
): Promise<{
  similarities: { wordId: number; similarityValue: number }[];
  correct: { wordId: number; text: string }[];
}> {
  return { correct: [], similarities: [] };
}

async function onWordGuess({
  songId,
  guess,
  gameState,
  setGameState,
}: {
  songId: number;
  guess: string;
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState | null>>;
}) {
  const results = await fetchWordGuessResults(songId, guess);

  const updates: {
    wordId: number;
    closestGuess: string;
    similarity: number;
  }[] = [];
  for (const similarityRes of results.similarities) {
    const wordId = similarityRes.wordId;
    const currWordState = gameState.words[wordId];
    if (
      currWordState.similarity &&
      currWordState.similarity >= similarityRes.similarityValue
    )
      continue;

    // else better similarity - update
    updates.push({
      wordId,
      closestGuess: guess,
      similarity: similarityRes.similarityValue,
    });
  }

  for (const reveal of results.correct) {
    const wordId = reveal.wordId;
    updates.push({
      wordId,
      closestGuess: reveal.text,
      similarity: 1,
    });
  }

  if (updates.length !== 0) {
    setGameState((currGameState) => {
      if (!currGameState) return null;

      const newGameState: GameState = {
        ...currGameState,
      };
      const newWords = { ...currGameState.words };
      for (const update of updates) {
        newWords[update.wordId] = {
          closestGuess: update.closestGuess,
          len: currGameState.words[update.wordId].len,
          similarity: update.similarity,
        };
      }

      return newGameState;
    });
  }
}

const GameArea = () => {
  const songId = 7;

  const [inputValue, setInputValue] = useState<string>("");
  const [pastGuesses, setPastGuesses] = useState<string[]>([]);

  const [songLayout, setSongLayout] = useState<SongLayout | null>(null);

  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    async function initialiseGame() {
      const initialLayout = await fetchSong(songId);

      setSongLayout(initialLayout);

      setGameState(getInitialStateFromLayout(initialLayout));
    }
    initialiseGame();
  }, []);

  if (!songLayout || !gameState) {
    return <div>Loading...</div>;
  }

  console.log({ songLayout, gameState });
  return (
    <div>
      <form
        action="submit"
        onSubmit={(e) => {
          e.preventDefault();
          setPastGuesses((curr) => {
            // if (previouslyGuessed) {
            //     /* stuff */
            //      return curr
            // }
            return [...curr, inputValue];
          });
          onWordGuess({ songId, gameState, guess: inputValue, setGameState });
          setInputValue("");
        }}
      >
        <input
          type="text"
          placeholder="Guess a word"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button>Guess word</button>
      </form>
      <fieldset>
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
      <div>
        {songLayout.tokens.map((token, index) => {
          if (token.type === "formatting") {
            return token.text;
          }
          const prefix =
            index !== 0 && songLayout.tokens[index - 1].type === "word"
              ? " "
              : "";
          // else token.type === "word"
          const word = gameState.words[token.tokenId];
          return <span key={token.tokenId}>{`${prefix}<${word.len}>`}</span>;
        })}
      </div>
    </div>
  );
};

export default GameArea;
