"use client";

import { clearSavedGames } from "@/libs/savedGames";
import { useSavedGames } from "@/libs/useSavedGames";
import Link from "next/link";
import { useRef } from "react";
import Loading from "../loading/loading";
import Modal from "../modal/modal";
import PastGame from "./past-game";
import { useShownTitles } from "./use-shown-titles";

const BUTTON =
  "border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised";

// Every game saved in this browser, last played first. Makes no requests.
const PastGames = () => {
  const clearRef = useRef<HTMLDialogElement>(null);
  const games = useSavedGames();
  const { shownIds, setShownIds, toggleTitle } = useShownTitles();
  const areAllShown = games?.every(({ id }) => shownIds.has(id)) ?? false;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Past games</h1>
        {games !== null && games.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setShownIds(
                  new Set(areAllShown ? [] : games.map(({ id }) => id)),
                )
              }
              className={BUTTON}
            >
              {areAllShown ? "Hide all titles" : "Show all titles"}
            </button>
            <button
              type="button"
              onClick={() => clearRef.current?.showModal()}
              className={BUTTON}
            >
              Clear past games
            </button>
          </div>
        )}
      </div>
      {games === null && <Loading label="Loading past games" />}
      {games?.length === 0 && (
        <p>
          No games yet. Play the{" "}
          <Link href="/daily" className="underline">
            Daily
          </Link>{" "}
          song, or{" "}
          <Link href="/new-game" className="underline">
            Practice
          </Link>{" "}
          with any other.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {games?.map((game) => (
          <PastGame
            key={game.id}
            game={game}
            isTitleShown={shownIds.has(game.id)}
            onToggleTitle={() => toggleTitle(game.id)}
          />
        ))}
      </ul>
      <Modal dialogRef={clearRef} title="Clear past games?">
        <p>
          This removes every game saved in this browser, including any
          you&apos;re partway through. It can&apos;t be undone.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              clearSavedGames();
              clearRef.current?.close();
            }}
            className="border-2 border-danger text-danger bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised"
          >
            Clear them all
          </button>
          <button
            type="button"
            onClick={() => clearRef.current?.close()}
            className={BUTTON}
          >
            Keep them
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default PastGames;
