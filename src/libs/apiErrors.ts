import { isAxiosError } from "axios";
import { FailedGuess } from "./gameTypes";

// What a failed request tells us: its HTTP status and body, if it got a response at all.
export type RequestFailure = { status?: number; body?: unknown };

export function toRequestFailure(reason: unknown): RequestFailure {
  return isAxiosError(reason)
    ? { status: reason.response?.status, body: reason.response?.data }
    : {};
}

function stringField(body: unknown, field: string): string | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const value = (body as Record<string, unknown>)[field];
  return typeof value === "string" ? value : undefined;
}

// The API's error code and the HTTP status, so the cause is visible: "internal_error, 500".
export function describeCause({ status, body }: RequestFailure): string {
  const cause = [stringField(body, "code"), status].filter(
    (part) => part !== undefined,
  );
  return cause.length > 0 ? cause.join(", ") : "no response";
}

export function describeSongFailure(
  songId: number,
  failure: RequestFailure,
): string {
  return stringField(failure.body, "code") === "song_not_found"
    ? `There's no song ${songId}.`
    : `Couldn't load song ${songId} (${describeCause(failure)}).`;
}

export function describeRandomSongFailure(failure: RequestFailure): string {
  return `Couldn't pick a random song (${describeCause(failure)}).`;
}

export function describeDailySongFailure(failure: RequestFailure): string {
  return `Couldn't get today's song (${describeCause(failure)}).`;
}

/** Whether the API turned the request down, so sending it again would fail the same way. */
export function isRejected({ status }: RequestFailure): boolean {
  // 408 and 429 only say "not now".
  return (
    status !== undefined &&
    status >= 400 &&
    status < 500 &&
    ![408, 429].includes(status)
  );
}

// A 4xx is about the guess, so the API's message is shown as written ("xyzzy" isn't a
// word we know.). Anything else is our fault: show the code and status, so the cause is
// visible: "x" couldn't be checked (missing_embedding, 500).
export function describeFailedPiece(
  piece: string,
  failure: RequestFailure,
): string {
  const { status, body } = failure;
  const detail = stringField(body, "detail");
  if (status !== undefined && status >= 400 && status < 500 && detail) {
    return detail;
  }
  return `"${piece}" couldn't be checked (${describeCause(failure)}).`;
}

/** Why one guess among several couldn't be scored. */
export function describeFailedGuess({ guess, error }: FailedGuess): string {
  // The one error that's our fault rather than the guess's: its message is for us.
  return error.code === "missing_embedding"
    ? describeFailedPiece(guess, { body: error })
    : error.detail;
}
