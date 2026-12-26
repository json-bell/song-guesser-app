import { isAxiosError } from "axios";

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

// A 4xx is about the guess, so the API's message is shown as written ("xyzzy" isn't a
// word we know.). Anything else is our fault: show the code and status, so the cause is
// visible: "x" couldn't be checked (missing_embedding, 500).
export function describeFailedPiece(
  piece: string,
  { status, body }: RequestFailure,
): string {
  const detail = stringField(body, "detail");
  if (status !== undefined && status >= 400 && status < 500 && detail) {
    return detail;
  }
  const cause = [stringField(body, "code"), status].filter(
    (part) => part !== undefined,
  );
  return `"${piece}" couldn't be checked (${cause.length > 0 ? cause.join(", ") : "no response"}).`;
}
