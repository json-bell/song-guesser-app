import { closenessColour } from "@/libs/closenessColour";
import { Dimming, HintColours } from "@/libs/displaySettings";

// Its own background, so it looks the same on a selected (filled) button.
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
