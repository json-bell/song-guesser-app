"use client";

import { gameUrl, randomSongId } from "@/libs/gameConfig";
import { Difficulty, GameConfig } from "@/libs/gameTypes";
import { useRouter } from "next/navigation";
import { useState } from "react";

type GameSetupProps = {
  initialConfig: GameConfig;
};

const SLIDERS: { key: keyof Difficulty; label: string }[] = [
  { key: "threshold", label: "Lyrics: hint when ≥" },
  { key: "reveal_threshold", label: "Lyrics: reveal when ≥" },
  { key: "title_threshold", label: "Title: hint when ≥" },
  { key: "title_reveal_threshold", label: "Title: reveal when ≥" },
];

// Everything chosen here is locked in for the whole game once it starts.
const GameSetup = ({ initialConfig }: GameSetupProps) => {
  const router = useRouter();
  const [songIdInput, setSongIdInput] = useState(`${initialConfig.songId}`);
  const [difficulty, setDifficulty] = useState(initialConfig.difficulty);

  const requestedId = Number(songIdInput);
  const songIdIsValid = Number.isInteger(requestedId) && requestedId > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (songIdIsValid)
          router.push(gameUrl({ songId: requestedId, difficulty }));
      }}
      className="flex flex-col gap-2"
    >
      <fieldset>
        <legend>Song Id:</legend>
        <input
          value={songIdInput}
          onChange={(e) => setSongIdInput(e.target.value)}
        ></input>
        <button
          type="button"
          onClick={() => setSongIdInput(`${randomSongId()}`)}
          className="border-2 border-border bg-surface rounded-[8px] px-2 ml-2 cursor-pointer"
        >
          Random
        </button>
      </fieldset>
      <fieldset>
        <legend>Difficulty (a hint threshold of 1 turns hints off):</legend>
        {SLIDERS.map(({ key, label }) => (
          <label key={key} className="flex gap-2 items-center">
            <span className="w-48">{label}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={difficulty[key]}
              onChange={(e) =>
                setDifficulty((curr) => ({
                  ...curr,
                  [key]: Number(e.target.value),
                }))
              }
            />
            <span className="font-mono">{difficulty[key].toFixed(2)}</span>
          </label>
        ))}
      </fieldset>
      <button
        type="submit"
        disabled={!songIdIsValid}
        className="border-2 border-border bg-surface rounded-[8px] p-2 cursor-pointer disabled:opacity-50"
      >
        Start game
      </button>
    </form>
  );
};

export default GameSetup;
