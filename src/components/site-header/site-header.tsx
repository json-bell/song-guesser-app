"use client";

import Link from "next/link";
import ApiBanner from "../api-status/api-banner";
import ApiPill from "../api-status/api-pill";
import { useApiStatus } from "../api-status/use-api-status";
import { useRef } from "react";
import SettingsMenu from "../settings-menu/settings-menu";
import SiteNav from "../site-nav/site-nav";
import Tutorial from "../tutorial/tutorial";

// On every page, and stays mounted between them.
const SiteHeader = () => {
  const settingsRef = useRef<HTMLDialogElement>(null);
  const tutorialRef = useRef<HTMLDialogElement>(null);
  const { status, isSlow, isChecking, checkAgain } = useApiStatus();

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 border-b border-border bg-surface">
        {/* Not "/", which only redirects here: that redirect breaks React's timing in development. */}
        <Link href="/new-game" className="text-lg font-bold">
          Swiftle
        </Link>
        {/* On a phone the links take a row of their own, under the rest. */}
        <SiteNav
          onViewTutorial={() => tutorialRef.current?.showModal()}
          className="order-last basis-full sm:order-none sm:basis-auto"
        />
        <div className="flex items-center gap-3 ml-auto">
          <ApiPill status={status} />
          <SettingsMenu dialogRef={settingsRef} />
          <Tutorial
            dialogRef={tutorialRef}
            onChangeStyles={() => {
              tutorialRef.current?.close();
              settingsRef.current?.showModal();
            }}
          />
        </div>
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
