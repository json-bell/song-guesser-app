"use client";

import { useEffect, useState } from "react";

type Word = {
  wordId: number;
  len: number;
  closestGuess: null | string;
  similarity: null | number;
};

type TitleWord = {
  titleWordId: number;
  len: number;
  word: null | string;
  isGuessed: boolean;
};

type Token =
  | {
      type: "word";
      wordIndex: number;
      len: number;
    }
  | {
      type: "formatting";
      content: string;
    };

type SongLayout = {
  songId: number;
  title: string;
  tokens: Token[];
};

type GameState = {
  words: Word[];
  title: TitleWord[];
};

async function fetchSong(songId: number): Promise<SongLayout> {
  return {
    songId: 170,
    title: "How Are You",
    tokens: [
      { type: "word", wordIndex: 0, len: 3 },
      { type: "word", wordIndex: 1, len: 3 },
      { type: "word", wordIndex: 2, len: 3 },
      { type: "word", wordIndex: 3, len: 5 },
      { type: "formatting", content: "?" },
    ],
  };
}

function getInitialStateFromLayout(layout: SongLayout): GameState {
  return {
    title: layout.title.split(/\s+/).map((word, index) => ({
      titleWordId: index,
      isGuessed: false,
      len: word.length,
      word,
    })),
    words: layout.tokens
      .filter((token) => token.type === "word")
      .map(({ len, wordIndex }) => ({
        closestGuess: null,
        len,
        similarity: 0,
        wordId: wordIndex, // Is this one needed? Always ends up in order of 0,1,2,3,4,5 etc anyways that just matches the index array
      })),
  };
}

const GameArea = () => {
  const songId = 170;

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
        {gameState.title.map(({ isGuessed, len, word, titleWordId }, index) => {
          const prefix = index === 0 ? "" : " ";
          if (isGuessed) return word;
          return <span key={titleWordId}>{`${prefix}<${len}>`}</span>;
        })}
      </div>
      <div>
        {songLayout.tokens.map((token, index) => {
          if (token.type === "formatting") {
            return token.content;
          }
          const prefix =
            index !== 0 && songLayout.tokens[index - 1].type === "word"
              ? " "
              : "";
          // else token.type === "word"
          const word = gameState.words[token.wordIndex];
          return <span key={word.wordId}>{`${prefix}<${word.len}>`}</span>;
        })}
      </div>
    </div>
  );
};

export default GameArea;
