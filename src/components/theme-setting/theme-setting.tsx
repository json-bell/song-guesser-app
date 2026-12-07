"use client";

import {
  readThemeChoice,
  setThemeChoice,
  subscribeToThemeChoice,
  ThemeChoice,
} from "@/libs/theme";
import { useSyncExternalStore } from "react";

const OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: "system", label: "Match system" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const ThemeSetting = () => {
  // The server can't see localStorage, so it renders "system" and the client corrects it.
  const choice = useSyncExternalStore(
    subscribeToThemeChoice,
    readThemeChoice,
    () => "system" as const,
  );

  return (
    <label className="flex gap-2 items-center text-sm">
      <span className="text-muted">Theme</span>
      <select
        value={choice}
        onChange={(e) => setThemeChoice(e.target.value as ThemeChoice)}
        className="border border-border bg-surface-raised rounded-[6px] px-2 py-1 cursor-pointer"
      >
        {OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
};

export default ThemeSetting;
