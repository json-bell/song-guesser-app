// One of a fixed set of values, saved in this browser. In components, use it with
// useStoredChoice.
export type StoredChoice<Value extends string> = {
  // Its localStorage key: unique, and starting with "swiftle-".
  key: string;
  options: readonly Value[];
  defaultValue: Value;
};

export type ChoiceValue<Choice> =
  Choice extends StoredChoice<infer Value> ? Value : never;

const CHANGE_EVENT = "swiftle-stored-choice-change";

// Choices that couldn't be saved, as storage can be blocked (private mode, site settings).
// They still apply until the page is reloaded.
const unsaved = new Map<string, string>();

/** Infers the values from `options`, and checks the default is one of them. */
export function storedChoice<const Value extends string>(
  key: string,
  options: readonly Value[],
  defaultValue: NoInfer<Value>,
): StoredChoice<Value> {
  return { key, options, defaultValue };
}

/** The default, unless the text is exactly one of the options. */
export function parseChoice<Value extends string>(
  { options, defaultValue }: StoredChoice<Value>,
  text: string | null,
): Value {
  return options.find((option) => option === text) ?? defaultValue;
}

export function readChoice<Value extends string>(
  choice: StoredChoice<Value>,
): Value {
  let text = unsaved.get(choice.key) ?? null;
  try {
    text ??= localStorage.getItem(choice.key);
  } catch {
    // Blocked: use the default.
  }
  return parseChoice(choice, text);
}

export function saveChoice<Value extends string>(
  { key }: StoredChoice<Value>,
  value: Value,
) {
  try {
    localStorage.setItem(key, value);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, value);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Back to the defaults. Forgets the saved values, so a later change of default applies too. */
export function resetChoices(choices: readonly StoredChoice<string>[]) {
  for (const { key } of choices) {
    unsaved.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      // Blocked: nothing was saved.
    }
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Calls back when any choice changes, here or in another tab. Returns the unsubscribe. */
export function subscribeToChoices(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
