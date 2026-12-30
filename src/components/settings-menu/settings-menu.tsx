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
import { PIN_GUESS_BOX } from "@/libs/pinChoice";
import {
  ChoiceValue,
  resetChoices,
  StoredChoice,
  subscribeToChoices,
} from "@/libs/storedChoice";
import { useHintColours } from "@/libs/useHintColours";
import { useStoredChoice } from "@/libs/useStoredChoice";
import { useEffect } from "react";
import ColourDots from "../colour-dots/colour-dots";
import CogIcon from "../icons/cog-icon";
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

const PIN_OPTIONS: RadioOption<ChoiceValue<typeof PIN_GUESS_BOX>>[] = [
  { value: "on", label: "On" },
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

type SettingsMenuProps = {
  dialogRef: ModalRef;
};

// The cog button and the settings it opens.
const SettingsMenu = ({ dialogRef }: SettingsMenuProps) => {
  const hintColours = useHintColours();
  const [dimming] = useStoredChoice(DIMMING);

  // The theme lives on <html>, outside React. The script in layout.tsx sets it on load.
  useEffect(() => subscribeToChoices(applyTheme), []);

  return (
    <>
      <button
        type="button"
        aria-label="Settings"
        title="Settings"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="grid place-items-center border border-border bg-surface-raised rounded-[6px] p-2 text-lg cursor-pointer"
      >
        <CogIcon />
      </button>
      <Modal dialogRef={dialogRef} title="Settings" centreTitle>
        <h3 className="font-bold">Preview</h3>
        <SettingsSample />
        <h3 className="font-bold border-t border-border pt-3">
          Theme settings
        </h3>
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
        <h3 className="font-bold border-t border-border pt-3">Game settings</h3>
        <Setting
          choice={PIN_GUESS_BOX}
          legend="Keep the guess box on screen:"
          options={PIN_OPTIONS}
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
            className="border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised"
          >
            Reset default theme
          </button>
        </div>
      </Modal>
    </>
  );
};

export default SettingsMenu;
