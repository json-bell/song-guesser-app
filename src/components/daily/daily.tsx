"use client";

import { formatDailyDate } from "@/libs/describeSavedGame";
import { todayUtc } from "@/libs/daily";
import { Difficulty } from "@/libs/gameTypes";
import { useTodaysGames } from "@/libs/useSavedGames";
import { useSyncExternalStore } from "react";
import GameSetup from "../game-setup/game-setup";
import PastGame from "../past-games/past-game";
import { useShownTitles } from "../past-games/use-shown-titles";

type DailyProps = {
  initialDifficulty: Difficulty;
};

const neverChanges = () => () => {};

// Today's song: carry on with a game started today, or start a new one.
const Daily = ({ initialDifficulty }: DailyProps) => {
  // Left to the browser, as the server may write dates in another language.
  const today = useSyncExternalStore(neverChanges, todayUtc, () => null);
  const games = useTodaysGames();
  const { shownIds, toggleTitle } = useShownTitles();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">Daily song</h1>
        <p className="text-muted">
          {today && `${formatDailyDate(today)}. `}The same song for everyone,
          with a new one each day.
        </p>
      </div>
      {games.length > 0 && (
        <section className="flex flex-col gap-2">
          <p>Your games today:</p>
          <ul className="flex flex-col gap-3">
            {games.map((game) => (
              <PastGame
                key={game.id}
                game={game}
                isTitleShown={shownIds.has(game.id)}
                onToggleTitle={() => toggleTitle(game.id)}
                canRestart={false}
              />
            ))}
          </ul>
          <p className="border-t border-border pt-4 mt-2">
            Or start a new game:
          </p>
        </section>
      )}
      <GameSetup
        initialConfig={{ songId: null, difficulty: initialDifficulty }}
        isDailyOnly
      />
    </div>
  );
};

export default Daily;
