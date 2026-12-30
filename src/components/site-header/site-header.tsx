"use client";

import Link from "next/link";
import ApiBanner from "../api-status/api-banner";
import ApiPill from "../api-status/api-pill";
import { useApiStatus } from "../api-status/use-api-status";
import { useRef } from "react";
import { ModalRef } from "../modal/modal";
import SettingsMenu from "../settings-menu/settings-menu";
import Tutorial from "../tutorial/tutorial";

function switchModal(from: ModalRef, to: ModalRef) {
  from.current?.close();
  to.current?.showModal();
}

// On every page, and stays mounted between them.
const SiteHeader = () => {
  const settingsRef = useRef<HTMLDialogElement>(null);
  const tutorialRef = useRef<HTMLDialogElement>(null);
  const { status, isSlow, isChecking, checkAgain } = useApiStatus();

  return (
    <>
      <header className="flex justify-between items-center gap-4 px-6 py-3 border-b border-border bg-surface">
        {/* Not "/", which only redirects here: that redirect breaks React's timing in development. */}
        <Link href="/new-game" className="text-lg font-bold">
          Swiftle
        </Link>
        <div className="flex items-center gap-3">
          <ApiPill status={status} />
          <SettingsMenu
            dialogRef={settingsRef}
            onViewTutorial={() => switchModal(settingsRef, tutorialRef)}
          />
          <Tutorial
            dialogRef={tutorialRef}
            onChangeStyles={() => switchModal(tutorialRef, settingsRef)}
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
