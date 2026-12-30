import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBatch } from "./batch";

describe("createBatch", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("groups what arrives within the delay of the first", () => {
    const onFlush = vi.fn();
    const { add } = createBatch<string>(onFlush, 500);
    add("a");
    vi.advanceTimersByTime(400);
    add("b");
    expect(onFlush).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    add("c");
    vi.advanceTimersByTime(500);
    expect(onFlush.mock.calls).toEqual([[["a", "b"]], [["c"]]]);
  });

  it("flushes early, only once, and never with nothing", () => {
    const onFlush = vi.fn();
    const { add, flush } = createBatch<string>(onFlush, 500);
    flush();
    add("a");
    flush();
    vi.advanceTimersByTime(1000);
    expect(onFlush.mock.calls).toEqual([[["a"]]]);
  });
});
