"use client";

import Link from "next/link";
import ApiBanner from "../api-status/api-banner";
import ApiPill from "../api-status/api-pill";
import { useApiStatus } from "../api-status/use-api-status";
import ThemeSetting from "../theme-setting/theme-setting";

// On every page. Settings live here (UI v2 adds the closeness colour setting).
const SiteHeader = () => {
  const { status, isSlow, isChecking, checkAgain } = useApiStatus();

  return (
    <>
      <header className="flex justify-between items-center gap-4 px-6 py-3 border-b border-border bg-surface">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-lg font-bold">
            Swiftle
          </Link>
          <ApiPill status={status} />
        </div>
        <ThemeSetting />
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
