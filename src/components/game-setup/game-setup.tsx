"use client";

import apiClient from "@/libs/apiClient";
import { describeFailedPiece, toRequestFailure } from "@/libs/apiErrors";
import { getDifficultyName, PRESET_NAMES, PRESETS } from "@/libs/difficulty";
import { gameUrl } from "@/libs/gameConfig";
import { Difficulty, GameConfig, RandomSongResponse } from "@/libs/gameTypes";
import { useRouter } from "next/navigation";
import { useState } from "react";
import PadlockIcon from "../icons/padlock-icon";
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

const DIFFICULTY_OPTIONS = [...PRESET_NAMES, "Custom"] as const;

// Everything chosen here is locked in for the whole game once it starts.
const GameSetup = ({ initialConfig }: GameSetupProps) => {
  const router = useRouter();
  const [songIdInput, setSongIdInput] = useState(`${initialConfig.songId}`);
  const [difficulty, setDifficulty] = useState(initialConfig.difficulty);
  // Only decides whether the sliders are unlocked. It can't be worked out from the
  // thresholds: Custom starts on the last preset's values, and may pass through another's.
  const [isCustom, setIsCustom] = useState(
    getDifficultyName(initialConfig.difficulty) === "Custom",
  );
  const selectedOption = isCustom ? "Custom" : getDifficultyName(difficulty);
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
        <legend>Difficulty:</legend>
        <div className="flex flex-wrap gap-2 my-2">
          {/* Real radios, hidden visually but not from the keyboard or screen readers. The
              label is the button. Forced colours drop backgrounds, so those need their own. */}
          {DIFFICULTY_OPTIONS.map((option) => (
            <label
              key={option}
              className={
                "relative border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer " +
                "hover:bg-surface-raised " +
                "has-checked:bg-accent has-checked:border-accent has-checked:text-accent-contrast " +
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent " +
                "forced-colors:has-checked:forced-color-adjust-none forced-colors:has-checked:bg-[Highlight] " +
                "forced-colors:has-checked:text-[HighlightText]"
              }
            >
              <input
                type="radio"
                name="difficulty"
                value={option}
                checked={selectedOption === option}
                onChange={() => {
                  setIsCustom(option === "Custom");
                  // Custom keeps the current values, as a starting point to adjust.
                  if (option !== "Custom") setDifficulty(PRESETS[option]);
                }}
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </div>
        {/* Disabling the fieldset disables every input in it. */}
        <fieldset
          disabled={!isCustom}
          className="border-2 border-border bg-surface p-[8px] rounded-[8px] disabled:bg-transparent disabled:text-muted"
        >
          <legend className="px-1">
            {isCustom ? (
              "Difficulty details"
            ) : (
              <>
                <PadlockIcon className="mr-1 align-[-0.125em]" />
                Difficulty details (select Custom to edit)
              </>
            )}
          </legend>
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
          <p className="text-sm text-muted mt-2">
            A hint threshold of 1 turns hints off.
          </p>
        </fieldset>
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
