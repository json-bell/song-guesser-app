import apiClient from "@/libs/apiClient";
import { ApiStatus, getApiStatus } from "@/libs/apiStatus";
import { useState } from "react";
import useSWR from "swr";

const SLOW_AFTER_MS = 2000;

type ApiStatusCheck = {
  status: ApiStatus;
  // The first answer is taking a while, so the player should be told why.
  isSlow: boolean;
  isChecking: boolean;
  checkAgain: () => void;
};

// Whether the API and its database are up. Checks on load, on returning to the tab, on
// reconnecting, and again after a failure. Never on a timer: that would keep the free
// hosting awake.
export function useApiStatus(): ApiStatusCheck {
  const [isSlow, setIsSlow] = useState(false);
  const { data, error, isValidating, mutate } = useSWR(
    "/health/db",
    async (path: string) => (await apiClient.get(path)).data,
    {
      loadingTimeout: SLOW_AFTER_MS,
      onLoadingSlow: () => setIsSlow(true),
    },
  );

  return {
    status: getApiStatus(data !== undefined, error),
    isSlow,
    isChecking: isValidating,
    checkAgain: () => void mutate(),
  };
}
