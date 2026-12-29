// How the game looks (tickets 007 and 029), saved in this browser: each setting's options.
const DISPLAY_SETTINGS = {
  theme: ["dark", "light", "system"],
  hintColours: ["red-green", "orange-purple", "grey"],
  dimming: ["off", "weak", "strong"],
  outlines: [
    "green-purple",
    "blue-orange",
    "purple-yellow",
    "teal-pink",
    "off",
  ],
} as const;

export type DisplaySettingName = keyof typeof DISPLAY_SETTINGS;
export type DisplaySetting<Name extends DisplaySettingName> =
  (typeof DISPLAY_SETTINGS)[Name][number];

export type HintColours = DisplaySetting<"hintColours">;
export type Dimming = DisplaySetting<"dimming">;

export const DEFAULT_DISPLAY_SETTINGS: {
  [Name in DisplaySettingName]: DisplaySetting<Name>;
} = {
  theme: "dark",
  hintColours: "red-green",
  dimming: "weak",
  outlines: "green-purple",
};

const SETTING_NAMES = Object.keys(DISPLAY_SETTINGS) as DisplaySettingName[];

const STORAGE_KEYS: Record<DisplaySettingName, string> = {
  theme: "swiftle-theme",
  hintColours: "swiftle-hint-colours",
  dimming: "swiftle-dimming",
  outlines: "swiftle-outlines",
};

// These two are data attributes on <html>, which globals.css turns into colours. layout.tsx
// renders their defaults. Hint colours are set per word, in closenessColour.ts.
const ATTRIBUTE_SETTINGS = ["theme", "outlines"] as const;

const CHANGE_EVENT = "swiftle-display-settings-change";

// Choices that couldn't be saved, as storage can be blocked (private mode, site settings).
// They still apply until the page is reloaded.
const unsaved = new Map<DisplaySettingName, string>();

/** The default, unless the value is one of the setting's options. */
export function parseDisplaySetting<Name extends DisplaySettingName>(
  name: Name,
  value: unknown,
): DisplaySetting<Name> {
  const options: readonly DisplaySetting<Name>[] = DISPLAY_SETTINGS[name];
  return (
    options.find((option) => option === value) ?? DEFAULT_DISPLAY_SETTINGS[name]
  );
}

export function readDisplaySetting<Name extends DisplaySettingName>(
  name: Name,
): DisplaySetting<Name> {
  let stored = unsaved.get(name) ?? null;
  try {
    stored ??= localStorage.getItem(STORAGE_KEYS[name]);
  } catch {
    // Blocked: use the default.
  }
  return parseDisplaySetting(name, stored);
}

function applyAttributes() {
  const { dataset } = document.documentElement;
  for (const name of ATTRIBUTE_SETTINGS) {
    dataset[name] = readDisplaySetting(name);
  }
}

export function setDisplaySetting<Name extends DisplaySettingName>(
  name: Name,
  value: DisplaySetting<Name>,
) {
  try {
    localStorage.setItem(STORAGE_KEYS[name], value);
    unsaved.delete(name);
  } catch {
    unsaved.set(name, value);
  }
  applyAttributes();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// For useSyncExternalStore: fires on our own changes, and applies changes from other tabs.
export function subscribeToDisplaySettings(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    const isOurs =
      event.key === null ||
      SETTING_NAMES.some((name) => STORAGE_KEYS[name] === event.key);
    if (!isOurs) return;
    applyAttributes();
    onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

// Inlined in <head> so the saved attributes apply before the first paint (no flash). Anything
// that isn't an option is ignored, leaving the default.
const INIT_SETTINGS = ATTRIBUTE_SETTINGS.map((name) => [
  name,
  STORAGE_KEYS[name],
  DISPLAY_SETTINGS[name],
]);
export const DISPLAY_INIT_SCRIPT = `try{${JSON.stringify(
  INIT_SETTINGS,
)}.forEach(function(s){var v=localStorage.getItem(s[1]);if(s[2].indexOf(v)>=0)document.documentElement.dataset[s[0]]=v})}catch(e){}`;
