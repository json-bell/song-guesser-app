import {
  describeCounts,
  formatDate,
  SONG_CHOICE_LABELS,
} from "@/libs/describeSavedGame";
import { describeDifficulty, getDifficultyName } from "@/libs/difficulty";
import { gameUrl, newGameUrl } from "@/libs/gameConfig";
import { resumeSavedGame, SavedGame } from "@/libs/savedGames";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type PastGameProps = { game: SavedGame };

const BUTTON =
  "border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised";

// Pieces that wrap, so a row spreads out on a wide screen and stacks on a phone. The title is
// blanks until asked for, in case the player wants to try the song again.
const PastGame = ({ game }: PastGameProps) => {
  const router = useRouter();
  const [isTitleShown, setIsTitleShown] = useState(false);
  const { songId, difficulty, songChoice, counts, title } = game;
  const difficultyName = getDifficultyName(difficulty);

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-2 border-border bg-surface p-3 rounded-[8px]">
      <div className="flex flex-col gap-1">
        <h2 className="font-bold">
          Song {songId} ·{" "}
          {difficultyName === "Custom"
            ? describeDifficulty(difficulty)
            : difficultyName}{" "}
          · {SONG_CHOICE_LABELS[songChoice]}
        </h2>
        <p className="font-mono">
          {isTitleShown ? title.uncovered : title.hidden}
        </p>
        <p>
          {describeCounts(game)}
          {counts.guessesToWin !== null && (
            <span className="text-success">
              {" "}
              · Won in {counts.guessesToWin}
            </span>
          )}
        </p>
        <p className="flex flex-wrap gap-x-3 text-sm text-muted">
          <span>Last played {formatDate(game.updatedAt)}</span>
          <span>Started {formatDate(game.createdAt)}</span>
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setIsTitleShown((isShown) => !isShown)}
          className={BUTTON}
        >
          {isTitleShown ? "Hide title" : "Show title"}
        </button>
        <button
          type="button"
          onClick={() => {
            resumeSavedGame(game);
            router.push(gameUrl(game));
          }}
          className={BUTTON}
        >
          Resume
        </button>
        <Link href={newGameUrl(difficulty, songId)} className={BUTTON}>
          Restart
        </Link>
      </div>
    </li>
  );
};

export default PastGame;
