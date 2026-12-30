"use client";

import { newGameUrl, parseNewGameConfig } from "@/libs/gameConfig";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

type NavLinksProps = {
  onViewTutorial: () => void;
  // When a link is followed.
  onNavigate?: () => void;
  linkClassName: string;
};

type NewGameLinkProps = Pick<NavLinksProps, "onNavigate" | "linkClassName"> & {
  href?: string;
};

const NewGameLink = ({
  href = "/new-game",
  onNavigate,
  linkClassName,
}: NewGameLinkProps) => (
  <Link
    href={href}
    onClick={onNavigate}
    aria-current={usePathname() === "/new-game" ? "page" : undefined}
    className={linkClassName}
  >
    New game
  </Link>
);

// From a game, the form starts on that game's difficulty.
const NewGameLinkFromPage = (props: NewGameLinkProps) => {
  const isGame = usePathname().startsWith("/game/");
  const searchParams = useSearchParams();
  if (!isGame) return <NewGameLink {...props} />;
  const { difficulty } = parseNewGameConfig(Object.fromEntries(searchParams));
  return <NewGameLink {...props} href={newGameUrl(difficulty)} />;
};

// The site's pages, for a <nav>. In the header on a wide screen, and in its menu on a phone.
const NavLinks = ({
  onViewTutorial,
  onNavigate,
  linkClassName,
}: NavLinksProps) => (
  <>
    {/* The build can't know a page's search params, so it renders the plain link. */}
    <Suspense
      fallback={
        <NewGameLink onNavigate={onNavigate} linkClassName={linkClassName} />
      }
    >
      <NewGameLinkFromPage
        onNavigate={onNavigate}
        linkClassName={linkClassName}
      />
    </Suspense>
    <Link
      href="/past-games"
      onClick={onNavigate}
      aria-current={usePathname() === "/past-games" ? "page" : undefined}
      className={linkClassName}
    >
      Past games
    </Link>
    <button type="button" onClick={onViewTutorial} className={linkClassName}>
      Tutorial
    </button>
  </>
);

export default NavLinks;
