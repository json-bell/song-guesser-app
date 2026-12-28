import { isAxiosError } from "axios";

export type ApiStatus = "loading" | "connected" | "failed";

// A request that ran out of time means the API is still waking up, not that it's broken.
function isTimeout(error: unknown): boolean {
  return isAxiosError(error) && error.code === "ECONNABORTED";
}

export function getApiStatus(hasAnswered: boolean, error: unknown): ApiStatus {
  // Checked first: a check that fails later keeps the earlier answer alongside its error.
  if (error) return isTimeout(error) ? "loading" : "failed";
  return hasAnswered ? "connected" : "loading";
}
