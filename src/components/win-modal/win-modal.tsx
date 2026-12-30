"use client";

import { GameStats } from "@/libs/gameStats";
import Link from "next/link";
import { useEffect, useRef } from "react";
import Modal from "../modal/modal";

type WinModalProps = {
  guessesToWin: number;
  stats: GameStats;
  newGameHref: string;
};

// Opens when it's first rendered, so render it from the moment the game is won.
const WinModal = ({ guessesToWin, stats, newGameHref }: WinModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <Modal dialogRef={dialogRef} title="You've won!">
      <p>
        You uncovered the title in{" "}
        <strong>
          {guessesToWin} {guessesToWin === 1 ? "guess" : "guesses"}
        </strong>
        , with {stats.lyricWordsRevealed} of {stats.lyricWordsTotal} lyric words
        revealed.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="border-2 border-accent bg-accent text-accent-contrast rounded-[8px] px-3 py-1 cursor-pointer"
        >
          Keep guessing
        </button>
        <Link
          href={newGameHref}
          className="border-2 border-border bg-surface rounded-[8px] px-3 py-1 hover:bg-surface-raised"
        >
          Practice
        </Link>
      </div>
    </Modal>
  );
};

export default WinModal;
