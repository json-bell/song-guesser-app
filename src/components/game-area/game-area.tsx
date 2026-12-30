"use client";

import { describeSongFailure, toRequestFailure } from "@/libs/apiErrors";
import { sourceForStartingAgain } from "@/libs/daily";
import { describeSongChoice } from "@/libs/describeSavedGame";
import { describeDifficulty } from "@/libs/difficulty";
import { GameConfig, GameStartResponse } from "@/libs/gameTypes";
import { getBlankWords } from "@/libs/guessResults";
import {
  createSavedGame,
  findSavedGame,
  resumeSavedGame,
  SavedGame,
  shouldAskToResume,
} from "@/libs/savedGames";
import { fetchSong } from "@/libs/songs";
import { useEffect, useState } from "react";
import GameBoard from "../game-board/game-board";
import Game from "../game/game";
import Loading from "../loading/loading";
import ResumePrompt from "../resume-prompt/resume-prompt";

type GameAreaProps = {
  // From the URL, and fixed for the whole game.
  config: GameConfig;
};

type OpenGame = {
  song: GameStartResponse;
  savedGame: SavedGame;
  // Nothing is sent or revealed until the player has chosen.
  isAsking: boolean;
};

// Loads the song, then opens the last played attempt at it, or creates one.
const GameArea = ({ config }: GameAreaProps) => {
  const [openGame, setOpenGame] = useState<OpenGame | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore a load that finishes after this game has been left.
    let isStale = false;
    async function initialiseGame() {
      try {
        const song = await fetchSong(config.songId);
        if (isStale) return;

        // Only now, so a link to a missing song saves nothing.
        const savedGame =
          findSavedGame(config) ??
          createSavedGame(config, { songChoice: "specific" }, song);
        setOpenGame({
          song,
          savedGame,
          isAsking: shouldAskToResume(savedGame),
        });
      } catch (reason) {
        if (!isStale)
          setLoadError(
            describeSongFailure(config.songId, toRequestFailure(reason)),
          );
      }
    }
    initialiseGame();
    return () => {
      isStale = true;
    };
  }, [config]);

  const gameHeader = (
    <p>
      Song {config.songId}
      {openGame?.savedGame.songChoice === "daily" &&
        ` · ${describeSongChoice(openGame.savedGame)}`}{" "}
      · Difficulty: {describeDifficulty(config.difficulty)}
    </p>
  );

  if (loadError) {
    return (
      <div>
        {gameHeader}
        <p>{loadError}</p>
      </div>
    );
  }

  if (!openGame) {
    return <Loading label="Loading song" />;
  }

  const { song, savedGame, isAsking } = openGame;

  return (
    // As wide as the page, never as wide as its contents, so the guess box can narrow.
    <div className="w-full">
      {gameHeader}
      {isAsking ? (
        <>
          <ResumePrompt
            game={savedGame}
            onResume={() => {
              resumeSavedGame(savedGame);
              setOpenGame({ song, savedGame, isAsking: false });
            }}
            onStartAgain={() =>
              setOpenGame({
                song,
                savedGame: createSavedGame(
                  config,
                  sourceForStartingAgain(savedGame),
                  song,
                ),
                isAsking: false,
              })
            }
          />
          <GameBoard
            song={song}
            difficulty={config.difficulty}
            words={getBlankWords(song)}
            highlights={{}}
          />
        </>
      ) : (
        <Game key={savedGame.id} song={song} savedGame={savedGame} />
      )}
    </div>
  );
};

export default GameArea;
