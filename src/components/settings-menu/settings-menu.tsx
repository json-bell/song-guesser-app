"use client";

import {
  applyDisplayAttributes,
  Dimming,
  DIMMING,
  HINT_COLOURS,
  HintColours,
  Outlines,
  OUTLINES,
  Theme,
  THEME,
} from "@/libs/displaySettings";
import { StoredChoice, subscribeToChoices } from "@/libs/storedChoice";
import { useStoredChoice } from "@/libs/useStoredChoice";
import { useEffect, useId, useRef } from "react";
import CrossIcon from "../icons/cross-icon";
import MenuIcon from "../icons/menu-icon";
import RadioButtons, { RadioOption } from "../radio-buttons/radio-buttons";
import SettingsSample from "./settings-sample";
import { HintStrip, OutlineSwatch } from "./swatches";

const THEME_OPTIONS: RadioOption<Theme>[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match system" },
];

const HINT_COLOUR_LABELS: { value: HintColours; label: string }[] = [
  { value: "red-green", label: "Red to green" },
  { value: "orange-purple", label: "Orange to purple" },
  { value: "grey", label: "Grey" },
];

const DIMMING_LABELS: { value: Dimming; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "weak", label: "Weak" },
  { value: "strong", label: "Strong" },
];

const OUTLINE_OPTIONS: RadioOption<Outlines>[] = [
  {
    value: "green-purple",
    label: "Green and purple",
    swatch: <OutlineSwatch outlines="green-purple" />,
  },
  {
    value: "blue-orange",
    label: "Blue and orange",
    swatch: <OutlineSwatch outlines="blue-orange" />,
  },
  {
    value: "purple-yellow",
    label: "Purple and yellow",
    swatch: <OutlineSwatch outlines="purple-yellow" />,
  },
  {
    value: "teal-pink",
    label: "Teal and pink",
    swatch: <OutlineSwatch outlines="teal-pink" />,
  },
  { value: "off", label: "Off" },
];

type SettingProps<Value extends string> = {
  choice: StoredChoice<Value>;
  legend: string;
  options: RadioOption<Value>[];
};

// Applies and saves as soon as it's chosen.
const Setting = <Value extends string>({
  choice,
  legend,
  options,
}: SettingProps<Value>) => {
  const [value, setValue] = useStoredChoice(choice);
  return (
    <fieldset>
      <legend>{legend}</legend>
      <RadioButtons
        name={choice.key}
        options={options}
        value={value}
        onChange={setValue}
      />
    </fieldset>
  );
};

// The burger button and the settings it opens. showModal() keeps focus inside, closes on
// Escape, and gives focus back to the button.
const SettingsMenu = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [hintColours] = useStoredChoice(HINT_COLOURS);
  const [dimming] = useStoredChoice(DIMMING);

  // Theme and outlines live on <html>, outside React. The script in layout.tsx sets them on load.
  useEffect(() => subscribeToChoices(applyDisplayAttributes), []);

  return (
    <>
      <button
        type="button"
        aria-label="Settings"
        title="Settings"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="grid place-items-center border border-border bg-surface-raised rounded-[6px] p-2 cursor-pointer"
      >
        <MenuIcon />
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        // The content fills the dialog, so a click on the dialog itself is on its backdrop.
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className={
          "m-auto w-[min(36rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto " +
          "overscroll-contain border-2 border-border bg-surface text-text rounded-[8px] " +
          "backdrop:bg-scrim"
        }
      >
        <div className="flex flex-col gap-3 p-4">
          <div className="flex justify-between items-center">
            <h2 id={titleId} className="text-lg font-bold">
              Settings
            </h2>
            <button
              type="button"
              aria-label="Close settings"
              onClick={() => dialogRef.current?.close()}
              className="grid place-items-center border border-border bg-surface-raised rounded-[6px] p-2 cursor-pointer"
            >
              <CrossIcon />
            </button>
          </div>
          <SettingsSample />
          <Setting choice={THEME} legend="Theme:" options={THEME_OPTIONS} />
          <Setting
            choice={HINT_COLOURS}
            legend="Hint colours, far to close:"
            options={HINT_COLOUR_LABELS.map((option) => ({
              ...option,
              swatch: (
                <HintStrip hintColours={option.value} dimming={dimming} />
              ),
            }))}
          />
          <Setting
            choice={DIMMING}
            legend="Dim far hints:"
            options={DIMMING_LABELS.map((option) => ({
              ...option,
              swatch: (
                <HintStrip hintColours={hintColours} dimming={option.value} />
              ),
            }))}
          />
          <Setting
            choice={OUTLINES}
            legend="Outlines (revealed, hinted, already found):"
            options={OUTLINE_OPTIONS}
          />
        </div>
      </dialog>
    </>
  );
};

export default SettingsMenu;
