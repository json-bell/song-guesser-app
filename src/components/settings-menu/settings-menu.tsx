"use client";

import {
  applyTheme,
  CLOSE_COLOUR,
  Colour,
  Dimming,
  DIMMING,
  DISPLAY_CHOICES,
  FAR_COLOUR,
  HINT_MARK,
  HintMark,
  REVEAL_COLOUR,
  REVEAL_MARK,
  RevealMark,
  Theme,
  THEME,
} from "@/libs/displaySettings";
import {
  resetChoices,
  StoredChoice,
  subscribeToChoices,
} from "@/libs/storedChoice";
import { useHintColours } from "@/libs/useHintColours";
import { useStoredChoice } from "@/libs/useStoredChoice";
import Link from "next/link";
import { useEffect } from "react";
import ColourDots from "../colour-dots/colour-dots";
import MenuIcon from "../icons/menu-icon";
import Modal, { ModalRef } from "../modal/modal";
import RadioButtons, { RadioOption } from "../radio-buttons/radio-buttons";
import SettingsSample from "./settings-sample";
import { HintStrip } from "./swatches";

const THEME_OPTIONS: RadioOption<Theme>[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match system" },
];

const DIMMING_LABELS: { value: Dimming; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "weak", label: "Weak" },
  { value: "strong", label: "Strong" },
];

const REVEAL_MARK_OPTIONS: RadioOption<RevealMark>[] = [
  { value: "underline", label: "Underline" },
  { value: "outline", label: "Outline" },
  { value: "tint", label: "Tint" },
  { value: "off", label: "Off" },
];

const HINT_MARK_OPTIONS: RadioOption<HintMark>[] = [
  { value: "underline", label: "Underline" },
  { value: "outline", label: "Outline" },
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

type ColourSettingProps = {
  choice: StoredChoice<Colour>;
  legend: string;
  strength: "far" | "close";
};

const ColourSetting = ({ choice, legend, strength }: ColourSettingProps) => {
  const [value, setValue] = useStoredChoice(choice);
  return (
    <fieldset className="flex items-center gap-2 sm:gap-3">
      {/* Floated, as a legend otherwise can't sit beside its options. */}
      <legend className="float-left w-22 shrink-0">{legend}</legend>
      <ColourDots
        name={choice.key}
        strength={strength}
        value={value}
        onChange={setValue}
      />
    </fieldset>
  );
};

const SECTION_TITLE = "text-lg font-bold";
const MENU_BUTTON =
  "border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised";

type SettingsMenuProps = {
  dialogRef: ModalRef;
  onViewTutorial: () => void;
};

// The burger button and the menu it opens.
const SettingsMenu = ({ dialogRef, onViewTutorial }: SettingsMenuProps) => {
  const hintColours = useHintColours();
  const [dimming] = useStoredChoice(DIMMING);

  // The theme lives on <html>, outside React. The script in layout.tsx sets it on load.
  useEffect(() => subscribeToChoices(applyTheme), []);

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
            className={MENU_BUTTON}
          >
            New game
          </Link>
          <Link
            href="/past-games"
            onClick={() => dialogRef.current?.close()}
            className={MENU_BUTTON}
          >
            Past games
          </Link>
          <button
            type="button"
            onClick={onViewTutorial}
            className={MENU_BUTTON}
          >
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
        <ColourSetting choice={FAR_COLOUR} legend="Far hints:" strength="far" />
        <ColourSetting
          choice={CLOSE_COLOUR}
          legend="Close hints:"
          strength="close"
        />
        <ColourSetting
          choice={REVEAL_COLOUR}
          legend="Reveals:"
          strength="close"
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
          choice={REVEAL_MARK}
          legend="Mark reveals with:"
          options={REVEAL_MARK_OPTIONS}
        />
        <Setting
          choice={HINT_MARK}
          legend="Mark hints with:"
          options={HINT_MARK_OPTIONS}
        />
        <div className="flex flex-wrap gap-2 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="border-2 border-accent bg-accent text-accent-contrast rounded-[8px] px-3 py-1 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => resetChoices(DISPLAY_CHOICES)}
            className={MENU_BUTTON}
          >
            Reset default theme
          </button>
        </div>
      </Modal>
    </>
  );
};

export default SettingsMenu;
