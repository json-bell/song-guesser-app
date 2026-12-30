"use client";

import { dailyUrl, newGameUrl, parseNewGameConfig } from "@/libs/gameConfig";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

type NavLinksProps = {
  onViewTutorial: () => void;
  // When a link is followed.
  onNavigate?: () => void;
  linkClassName: string;
};

type PageLinkProps = Pick<NavLinksProps, "onNavigate" | "linkClassName">;

const PageLink = ({
  href,
  label,
  onNavigate,
  linkClassName,
}: PageLinkProps & { href: string; label: string }) => (
  <Link
    href={href}
    onClick={onNavigate}
    aria-current={usePathname() === href.split("?")[0] ? "page" : undefined}
    className={linkClassName}
  >
    {label}
  </Link>
);

const StartLinks = ({
  dailyHref = "/daily",
  practiceHref = "/new-game",
  ...linkProps
}: PageLinkProps & { dailyHref?: string; practiceHref?: string }) => (
  <>
    <PageLink href={dailyHref} label="Daily" {...linkProps} />
    <PageLink href={practiceHref} label="Practice" {...linkProps} />
  </>
);

// From a game, the forms start on that game's difficulty.
const StartLinksFromPage = (linkProps: PageLinkProps) => {
  const isGame = usePathname().startsWith("/game/");
  const searchParams = useSearchParams();
  if (!isGame) return <StartLinks {...linkProps} />;
  const { difficulty } = parseNewGameConfig(Object.fromEntries(searchParams));
  return (
    <StartLinks
      {...linkProps}
      dailyHref={dailyUrl(difficulty)}
      practiceHref={newGameUrl(difficulty)}
    />
  );
};

// The site's pages, for a <nav>. In the header on a wide screen, and in its menu on a phone.
const NavLinks = ({ onViewTutorial, ...linkProps }: NavLinksProps) => (
  <>
    {/* The build can't know a page's search params, so it renders the plain links. */}
    <Suspense fallback={<StartLinks {...linkProps} />}>
      <StartLinksFromPage {...linkProps} />
    </Suspense>
    <PageLink href="/past-games" label="Past games" {...linkProps} />
    <button
      type="button"
      onClick={onViewTutorial}
      className={linkProps.linkClassName}
    >
      Tutorial
    </button>
  </>
);

export default NavLinks;
