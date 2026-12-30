import {
  describeCounts,
  describeSongChoice,
  formatDate,
} from "@/libs/describeSavedGame";
import { describeDifficulty, getDifficultyName } from "@/libs/difficulty";
import { isTodaysDaily } from "@/libs/daily";
import { dailyUrl, gameUrl, newGameUrl } from "@/libs/gameConfig";
import { clearSavedGame, resumeSavedGame, SavedGame } from "@/libs/savedGames";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import Modal from "../modal/modal";

type PastGameProps = {
  game: SavedGame;
  isTitleShown: boolean;
  onToggleTitle: () => void;
  canRestart?: boolean;
};

const BUTTON =
  "border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised";

// Pieces that wrap, so a row spreads out on a wide screen and stacks on a phone. The title is
// blanks until asked for, in case the player wants to try the song again.
const PastGame = ({
  game,
  isTitleShown,
  onToggleTitle,
  canRestart = true,
}: PastGameProps) => {
  const router = useRouter();
  const clearRef = useRef<HTMLDialogElement>(null);
  const { songId, difficulty, counts, title } = game;
  const difficultyName = getDifficultyName(difficulty);
  const isWon = counts.guessesToWin !== null;
  const name = [
    `Song ${songId}`,
    difficultyName === "Custom"
      ? describeDifficulty(difficulty)
      : difficultyName,
    describeSongChoice(game),
  ].join(" · ");

  return (
    <li
      className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-2 ${isWon ? "border-success" : "border-border"} bg-surface p-3 rounded-[8px]`}
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-bold">{name}</h2>
        <p className="font-mono">
          {isTitleShown ? title.uncovered : title.hidden}
        </p>
        <p>
          {describeCounts(game)}
          {isWon && (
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
        <button type="button" onClick={onToggleTitle} className={BUTTON}>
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
        {canRestart && (
          <Link
            href={
              isTodaysDaily(game)
                ? dailyUrl(difficulty)
                : newGameUrl(difficulty, songId)
            }
            className={BUTTON}
          >
            Restart
          </Link>
        )}
        <button
          type="button"
          onClick={() => clearRef.current?.showModal()}
          className={BUTTON}
        >
          Clear
        </button>
      </div>
      <Modal dialogRef={clearRef} title="Clear this game?">
        <p>
          <strong>{name}</strong>, with {describeCounts(game)}. This removes it
          from this browser, and can&apos;t be undone.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              clearRef.current?.close();
              clearSavedGame(game.id);
            }}
            className="border-2 border-danger text-danger bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised"
          >
            Clear it
          </button>
          <button
            type="button"
            onClick={() => clearRef.current?.close()}
            className={BUTTON}
          >
            Keep it
          </button>
        </div>
      </Modal>
    </li>
  );
};

export default PastGame;
