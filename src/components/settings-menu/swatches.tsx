import { closenessColour } from "@/libs/closenessColour";
import { Dimming, DisplaySetting, HintColours } from "@/libs/displaySettings";

// Swatches carry their own background, so they look the same on a selected (filled) button.
const FRAME = "inline-flex border border-border rounded-[4px] overflow-hidden";

const STRIP_STEPS = Array.from({ length: 9 }, (_, index) => index / 8);

type HintStripProps = { hintColours: HintColours; dimming: Dimming };

// Farthest to closest, on the background hints have in the game.
export const HintStrip = ({ hintColours, dimming }: HintStripProps) => (
  <span aria-hidden="true" className={`${FRAME} bg-surface-raised`}>
    {STRIP_STEPS.map((position) => (
      <span
        key={position}
        className="w-1.5 h-4"
        style={{
          backgroundColor: closenessColour(position, hintColours, dimming),
        }}
      />
    ))}
  </span>
);

type OutlineSwatchProps = { outlines: DisplaySetting<"outlines"> };

// data-outlines gives these squares that set's colours, whichever one the page is using.
export const OutlineSwatch = ({ outlines }: OutlineSwatchProps) => (
  <span aria-hidden="true" data-outlines={outlines} className={FRAME}>
    <span className="size-4 bg-mark-revealed" />
    <span className="size-4 bg-mark-hinted" />
    <span className="size-4 bg-mark-already-found" />
  </span>
);
