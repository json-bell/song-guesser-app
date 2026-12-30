import { Colour, COLOURS } from "@/libs/displaySettings";
import CrossIcon from "../icons/cross-icon";

const LABELS: Record<Colour, string> = {
  red: "Red",
  yellow: "Yellow",
  green: "Green",
  blue: "Blue",
  purple: "Purple",
  grey: "Grey",
};

type ColourDotsProps = {
  // Groups the radios: unique on the page.
  name: string;
  // Which version of each colour to show: far hints use fainter ones.
  strength: "far" | "close";
  value: Colour;
  onChange: (value: Colour) => void;
};

// A row of colours to pick one from, the selected one ringed and crossed. Like RadioButtons,
// they're real radios, so put them in a <fieldset> with a <legend>.
const ColourDots = ({
  name,
  strength,
  value: selected,
  onChange,
}: ColourDotsProps) => (
  <div className="flex flex-wrap gap-1.5 sm:gap-3">
    {COLOURS.map((colour) => (
      <label
        key={colour}
        title={LABELS[colour]}
        style={{ backgroundColor: `var(--${strength}-${colour})` }}
        className={
          "relative grid place-items-center size-7 rounded-full cursor-pointer text-bg " +
          "forced-color-adjust-none " +
          "has-checked:outline-2 has-checked:outline-offset-2 has-checked:outline-text " +
          "has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent"
        }
      >
        <input
          type="radio"
          name={name}
          value={colour}
          checked={selected === colour}
          onChange={() => onChange(colour)}
          className="sr-only"
        />
        <span className="sr-only">{LABELS[colour]}</span>
        {selected === colour && <CrossIcon />}
      </label>
    ))}
  </div>
);

export default ColourDots;
