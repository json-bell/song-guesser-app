// Light / dark / match system (ticket 007). "system" means no data-theme attribute, so
// globals.css follows prefers-color-scheme.
export type ThemeChoice = "light" | "dark" | "system";

const STORAGE_KEY = "swiftle-theme";
const CHANGE_EVENT = "swiftle-theme-change";

function isExplicitTheme(value: unknown): value is "light" | "dark" {
  return value === "light" || value === "dark";
}

// Inlined in <head> so the saved theme applies before the first paint (no flash).
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(
  STORAGE_KEY,
)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export function readThemeChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isExplicitTheme(stored) ? stored : "system";
  } catch {
    // Storage can be blocked (private mode, site settings).
    return "system";
  }
}

function applyThemeAttribute(choice: ThemeChoice) {
  const root = document.documentElement;
  if (isExplicitTheme(choice)) root.dataset.theme = choice;
  else delete root.dataset.theme;
}

export function setThemeChoice(choice: ThemeChoice) {
  applyThemeAttribute(choice);
  try {
    if (choice === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Not saved, but still applied for this page.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// For useSyncExternalStore: fires on our own changes, and applies changes from other tabs.
export function subscribeToThemeChoice(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    applyThemeAttribute(readThemeChoice());
    onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
