"use client";

import { newGameUrl, parseNewGameConfig } from "@/libs/gameConfig";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

const LINK = "cursor-pointer hover:underline aria-[current=page]:underline";

type NewGameLinkProps = { href: string };

const NewGameLink = ({ href }: NewGameLinkProps) => (
  <Link
    href={href}
    aria-current={usePathname() === "/new-game" ? "page" : undefined}
    className={LINK}
  >
    New game
  </Link>
);

// From a game, the form starts on that game's difficulty.
const NewGameLinkFromPage = () => {
  const isGame = usePathname().startsWith("/game/");
  const searchParams = useSearchParams();
  if (!isGame) return <NewGameLink href="/new-game" />;
  const { difficulty } = parseNewGameConfig(Object.fromEntries(searchParams));
  return <NewGameLink href={newGameUrl(difficulty)} />;
};

type SiteNavProps = {
  onViewTutorial: () => void;
  className?: string;
};

const SiteNav = ({ onViewTutorial, className = "" }: SiteNavProps) => (
  <nav className={`flex gap-5 ${className}`}>
    {/* The build can't know a page's search params, so it renders the plain link. */}
    <Suspense fallback={<NewGameLink href="/new-game" />}>
      <NewGameLinkFromPage />
    </Suspense>
    <Link
      href="/past-games"
      aria-current={usePathname() === "/past-games" ? "page" : undefined}
      className={LINK}
    >
      Past games
    </Link>
    <button type="button" onClick={onViewTutorial} className={LINK}>
      Tutorial
    </button>
  </nav>
);

export default SiteNav;
