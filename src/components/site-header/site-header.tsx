"use client";

import Link from "next/link";
import ApiBanner from "../api-status/api-banner";
import ApiPill from "../api-status/api-pill";
import { useApiStatus } from "../api-status/use-api-status";
import { useRef } from "react";
import NavLinks from "../nav-links/nav-links";
import NavMenu from "../nav-menu/nav-menu";
import SettingsMenu from "../settings-menu/settings-menu";
import Tutorial from "../tutorial/tutorial";

// On every page, and stays mounted between them.
const SiteHeader = () => {
  const settingsRef = useRef<HTMLDialogElement>(null);
  const tutorialRef = useRef<HTMLDialogElement>(null);
  const { status, isSlow, isChecking, checkAgain } = useApiStatus();

  const viewTutorial = () => tutorialRef.current?.showModal();

  return (
    <>
      <header className="relative flex items-center gap-3 px-4 sm:px-6 py-3 border-b border-border bg-surface">
        {/* Not "/", which only redirects here: that redirect breaks React's timing in development. */}
        <Link href="/new-game" className="text-lg font-bold">
          Swiftle
        </Link>
        <ApiPill status={status} />
        <div className="flex items-center gap-2 sm:gap-5 ml-auto">
          <nav className="hidden sm:flex gap-5">
            <NavLinks
              onViewTutorial={viewTutorial}
              linkClassName="cursor-pointer hover:underline aria-[current=page]:underline"
            />
          </nav>
          <SettingsMenu dialogRef={settingsRef} />
          <NavMenu onViewTutorial={viewTutorial} className="sm:hidden" />
        </div>
        <Tutorial
          dialogRef={tutorialRef}
          onChangeStyles={() => {
            tutorialRef.current?.close();
            settingsRef.current?.showModal();
          }}
        />
      </header>
      <ApiBanner
        status={status}
        isSlow={isSlow}
        isChecking={isChecking}
        onCheckAgain={checkAgain}
      />
    </>
  );
};

export default SiteHeader;
