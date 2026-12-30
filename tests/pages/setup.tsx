import { cleanup, configure } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, vi } from "vitest";

// The parts of a browser and of Next that a test doesn't have.

// CI machines can be slow. A passing test never waits this long.
configure({ asyncUtilTimeout: 5000 });

// Links and the router only say where to go: `visit` listens, and shows that page.
vi.mock("next/link", () => ({
  default: (props: ComponentProps<"a">) => <a {...props} />,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: (url: string) =>
      window.dispatchEvent(new CustomEvent("go", { detail: url })),
  }),
}));

// jsdom has <dialog>, but can't open one.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};

beforeEach(() => {
  // Only the clock: real timers keep running.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-03-01T12:00:00Z") });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});
