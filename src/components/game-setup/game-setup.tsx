"use client";

import apiClient from "@/libs/apiClient";
import { describeFailedPiece, toRequestFailure } from "@/libs/apiErrors";
import { gameUrl } from "@/libs/gameConfig";
import { Difficulty, GameConfig, RandomSongResponse } from "@/libs/gameTypes";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Loading from "../loading/loading";
import NumberSlider from "../number-slider/number-slider";
import TextInput from "../text-input/text-input";

type GameSetupProps = {
  initialConfig: GameConfig;
};

async function fetchRandomSongId(): Promise<number> {
  const response = await apiClient.get<RandomSongResponse>("/songs/random");
  return response.data.song_id;
}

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
  const [isPickingSong, setIsPickingSong] = useState(false);
  const [randomError, setRandomError] = useState<string | null>(null);

  async function pickRandomSong() {
    setIsPickingSong(true);
    setRandomError(null);
    try {
      setSongIdInput(`${await fetchRandomSongId()}`);
    } catch (reason) {
      setRandomError(
        describeFailedPiece("random song", toRequestFailure(reason)),
      );
    } finally {
      setIsPickingSong(false);
    }
  }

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
        <TextInput
          size="sm"
          inputMode="numeric"
          aria-label="Song ID"
          value={songIdInput}
          onChange={setSongIdInput}
        />
        <button
          type="button"
          onClick={pickRandomSong}
          disabled={isPickingSong}
          className="border-2 border-border bg-surface rounded-[8px] px-2 ml-2 cursor-pointer disabled:opacity-50"
        >
          Random
        </button>
        {isPickingSong && <Loading label="Picking a song" className="ml-2" />}
        {randomError && <p className="text-danger">{randomError}</p>}
      </fieldset>
      <fieldset>
        <legend>Difficulty (a hint threshold of 1 turns hints off):</legend>
        {SLIDERS.map(({ key, label }) => (
          <NumberSlider
            key={key}
            label={label}
            value={difficulty[key]}
            onChange={(value) =>
              setDifficulty((curr) => ({ ...curr, [key]: value }))
            }
          />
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
