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
import Link from "next/link";
import { useEffect } from "react";
import MenuIcon from "../icons/menu-icon";
import Modal, { ModalRef } from "../modal/modal";
import RadioButtons, { RadioOption } from "../radio-buttons/radio-buttons";
import SettingsSample from "./settings-sample";
import { HintStrip, OutlineSwatch } from "./swatches";

const THEME_OPTIONS: RadioOption<Theme>[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match system" },
];

const HINT_COLOUR_GROUPS: {
  legend: string;
  options: { value: HintColours; label: string }[];
}[] = [
  {
    legend: "Two colours",
    options: [
      { value: "red-green", label: "Red to green" },
      { value: "blue-red", label: "Blue to red" },
      { value: "yellow-purple", label: "Yellow to purple" },
    ],
  },
  {
    legend: "One colour",
    options: [
      { value: "blue", label: "Blue" },
      { value: "green", label: "Green" },
      { value: "grey", label: "Grey" },
    ],
  },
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

const SECTION_TITLE = "text-lg font-bold";
const NAV_BUTTON =
  "border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised";

type SettingsMenuProps = {
  dialogRef: ModalRef;
  onViewTutorial: () => void;
};

// The burger button and the menu it opens.
const SettingsMenu = ({ dialogRef, onViewTutorial }: SettingsMenuProps) => {
  const [hintColours, setHintColours] = useStoredChoice(HINT_COLOURS);
  const [dimming] = useStoredChoice(DIMMING);

  // Theme and outlines live on <html>, outside React. The script in layout.tsx sets them on load.
  useEffect(() => subscribeToChoices(applyDisplayAttributes), []);

  return (
    <>
      <button
        type="button"
        aria-label="Menu"
        title="Menu"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="grid place-items-center border border-border bg-surface-raised rounded-[6px] p-2 cursor-pointer"
      >
        <MenuIcon />
      </button>
      <Modal dialogRef={dialogRef} title="Menu" centreTitle>
        <h3 className={SECTION_TITLE}>Nav</h3>
        <nav className="flex flex-wrap gap-2">
          <Link
            href="/new-game"
            onClick={() => dialogRef.current?.close()}
            className={NAV_BUTTON}
          >
            New game
          </Link>
          <Link
            href="/past-games"
            onClick={() => dialogRef.current?.close()}
            className={NAV_BUTTON}
          >
            Past games
          </Link>
          <button type="button" onClick={onViewTutorial} className={NAV_BUTTON}>
            View tutorial
          </button>
        </nav>
        <h3 className={`${SECTION_TITLE} border-t border-border pt-3`}>
          Theme
        </h3>
        <SettingsSample />
        <Setting
          choice={THEME}
          legend="Light or dark:"
          options={THEME_OPTIONS}
        />
        <fieldset>
          <legend>Hint colours, far to close:</legend>
          {/* The groups share a name, so only one radio across them is selected. */}
          {HINT_COLOUR_GROUPS.map(({ legend, options }) => (
            <fieldset key={legend} className="mt-1">
              <legend className="text-sm text-muted">{legend}</legend>
              <RadioButtons
                name={HINT_COLOURS.key}
                options={options.map((option) => ({
                  ...option,
                  swatch: (
                    <HintStrip hintColours={option.value} dimming={dimming} />
                  ),
                }))}
                value={hintColours}
                onChange={setHintColours}
              />
            </fieldset>
          ))}
        </fieldset>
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
      </Modal>
    </>
  );
};

export default SettingsMenu;
