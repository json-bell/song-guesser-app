"use client";

import {
  describeDailySongFailure,
  describeRandomSongFailure,
  describeSongFailure,
  toRequestFailure,
} from "@/libs/apiErrors";
import { getDifficultyName, PRESET_NAMES, PRESETS } from "@/libs/difficulty";
import {
  cleanSongIdInput,
  dailyUrl,
  gameUrl,
  NewGameConfig,
} from "@/libs/gameConfig";
import { Difficulty } from "@/libs/gameTypes";
import { createSavedGame, SongChoice, SongSource } from "@/libs/savedGames";
import { fetchDailySong, fetchRandomSongId, fetchSong } from "@/libs/songs";
import { useTodaysGames } from "@/libs/useSavedGames";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import PadlockIcon from "../icons/padlock-icon";
import Loading from "../loading/loading";
import NumberSlider from "../number-slider/number-slider";
import RadioButtons from "../radio-buttons/radio-buttons";
import TextInput from "../text-input/text-input";

type GameSetupProps = {
  initialConfig: NewGameConfig;
  // Only today's song, so only the difficulty is asked for.
  isDailyOnly?: boolean;
};

const SLIDERS: { key: keyof Difficulty; label: string }[] = [
  { key: "threshold", label: "Lyrics: hint when ≥" },
  { key: "reveal_threshold", label: "Lyrics: reveal when ≥" },
  { key: "title_threshold", label: "Title: hint when ≥" },
  { key: "title_reveal_threshold", label: "Title: reveal when ≥" },
];

const SONG_OPTIONS: { value: SongChoice; label: string }[] = [
  { value: "random", label: "Random" },
  { value: "specific", label: "Choose ID" },
  { value: "daily", label: "Daily" },
];

const DIFFICULTY_OPTIONS = ([...PRESET_NAMES, "Custom"] as const).map(
  (name) => ({ value: name, label: name }),
);

// Everything chosen here is locked in for the whole game once it starts.
const GameSetup = ({ initialConfig, isDailyOnly = false }: GameSetupProps) => {
  const router = useRouter();
  const songErrorId = useId();
  const hasTodaysGame = useTodaysGames().length > 0;
  const [songChoice, setSongChoice] = useState<SongChoice>(() => {
    if (isDailyOnly) return "daily";
    return initialConfig.songId === null ? "random" : "specific";
  });
  const [songIdInput, setSongIdInput] = useState(
    `${initialConfig.songId ?? ""}`,
  );
  const [songError, setSongError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const [difficulty, setDifficulty] = useState(initialConfig.difficulty);
  // Only decides whether the sliders are unlocked. It can't be worked out from the
  // thresholds: Custom starts on the last preset's values, and may pass through another's.
  const [isCustom, setIsCustom] = useState(
    getDifficultyName(initialConfig.difficulty) === "Custom",
  );
  const selectedDifficulty = isCustom
    ? "Custom"
    : getDifficultyName(difficulty);

  async function pickSong(): Promise<{ songId: number; source: SongSource }> {
    switch (songChoice) {
      case "daily": {
        const { song_id: songId, date } = await fetchDailySong();
        return { songId, source: { songChoice, dailyDate: date } };
      }
      case "random":
        return { songId: await fetchRandomSongId(), source: { songChoice } };
      case "specific":
        return { songId: Number(songIdInput), source: { songChoice } };
    }
  }

  // The song is settled before leaving the form, so a problem shows here, next to the choice.
  async function startGame() {
    if (songChoice === "specific" && songIdInput === "") {
      setSongError("Enter a song ID.");
      return;
    }

    let songId: number | null = null;
    setSongError(null);
    setIsStarting(true);
    try {
      const picked = await pickSong();
      songId = picked.songId;
      const config = { songId, difficulty };
      createSavedGame(config, picked.source, await fetchSong(songId));
      // Stays "starting" until the game page replaces the form.
      router.push(gameUrl(config));
    } catch (reason) {
      const failure = toRequestFailure(reason);
      if (songId !== null) setSongError(describeSongFailure(songId, failure));
      else if (songChoice === "daily")
        setSongError(describeDailySongFailure(failure));
      else setSongError(describeRandomSongFailure(failure));
      setIsStarting(false);
    }
  }

  const songErrorMessage = songError && (
    <p id={songErrorId} role="alert" className="text-danger mt-1">
      {songError}
    </p>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // The disabled button also stops Enter, but not a second click before it renders.
        if (!isStarting) startGame();
      }}
      className="flex flex-col gap-2"
    >
      {!isDailyOnly && (
        <fieldset>
          <legend>Song:</legend>
          <RadioButtons
            name="song"
            options={SONG_OPTIONS}
            value={songChoice}
            onChange={(choice) => {
              setSongChoice(choice);
              setSongError(null);
            }}
          />
          {songChoice === "specific" && (
            <label className="flex gap-2 items-center">
              Song ID
              <TextInput
                size="sm"
                inputMode="numeric"
                autoComplete="off"
                aria-invalid={songError !== null}
                aria-describedby={songError ? songErrorId : undefined}
                value={songIdInput}
                onChange={(text) => {
                  setSongIdInput(cleanSongIdInput(text));
                  setSongError(null);
                }}
              />
            </label>
          )}
          {songChoice === "daily" && hasTodaysGame && (
            <p>
              You&apos;ve already started today&apos;s song.{" "}
              <Link href={dailyUrl(difficulty)} className="underline">
                Resume it
              </Link>
            </p>
          )}
          {songErrorMessage}
        </fieldset>
      )}
      <fieldset>
        <legend>Difficulty:</legend>
        <RadioButtons
          name="difficulty"
          options={DIFFICULTY_OPTIONS}
          value={selectedDifficulty}
          onChange={(option) => {
            setIsCustom(option === "Custom");
            // Custom keeps the current values, as a starting point to adjust.
            if (option !== "Custom") setDifficulty(PRESETS[option]);
          }}
        />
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
      {isDailyOnly && songErrorMessage}
      <button
        type="submit"
        disabled={isStarting}
        className="border-2 border-border bg-surface rounded-[8px] p-2 cursor-pointer disabled:cursor-default"
      >
        {isStarting ? <Loading label="Starting" /> : "Start game"}
      </button>
    </form>
  );
};

export default GameSetup;
