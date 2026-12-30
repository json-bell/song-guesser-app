// Checks the design tokens' contrast floors (ticket 007) in both themes.
// Reads the palette and semantic tokens from src/app/globals.css, so it stays in step.
// Usage: npm run check:contrast
import { readFileSync } from "node:fs";

const css = readFileSync(
  new URL("../src/app/globals.css", import.meta.url),
  "utf8",
);

// Minimum contrast per [foreground, background] token pair.
const FLOORS = [
  ...["text", "text-muted"].flatMap((fg) =>
    ["bg", "surface", "surface-raised"].map((bg) => [fg, bg, 4.5]),
  ),
  ["accent-contrast", "accent", 4.5],
  // Hints sit in word boxes (surface-raised); the faintest must stay legible.
  ["hint-far", "surface-raised", 3],
  ["hint-near", "surface-raised", 4.5],
  ...["border", "accent", "success", "warning", "danger"].flatMap((fg) =>
    ["bg", "surface"].map((bg) => [fg, bg, 3]),
  ),
  ["hint-red", "surface-raised", 3],
  ["hint-green", "surface-raised", 4.5],
  ["hint-yellow", "surface-raised", 3],
  ["hint-cold", "surface-raised", 3],
  ["hint-hot", "surface-raised", 4.5],
  ["hint-purple", "surface-raised", 4.5],
  ["hint-green-far", "surface-raised", 3],
  ["hint-blue-far", "surface-raised", 3],
  ["hint-blue-near", "surface-raised", 4.5],
];

// Outlines around words on the page or in their boxes, and text in the surface panels.
const MARKS = ["revealed", "hinted", "already-found"];
const MARK_FLOORS = [
  ["bg", 3],
  ["surface-raised", 3],
  ["surface", 4.5],
];
const OUTLINE_SETS = [...css.matchAll(/\[data-outlines="([a-z-]+)"\] \{/g)]
  .map(([, name]) => name)
  .filter((name) => name !== "off");

function numberVar(name) {
  const match = css.match(new RegExp(`--${name}:\\s*([0-9.]+);`));
  if (!match) throw new Error(`--${name} not found`);
  return Number(match[1]);
}

// "neutral-500" → its oklch() components, from the shared lightness/chroma steps.
function paletteColour(paletteName) {
  const [, colour, step] = paletteName.match(/^([a-z]+)-(\d+)$/);
  return {
    lightness: numberVar(`l-${step}`),
    chroma: numberVar(`${colour}-c`) * numberVar(`c-${step}`),
    hue: numberVar(`${colour}-h`),
  };
}

// The semantic block is the one setting color-scheme (:root also holds the palette).
function semanticTokens(selector) {
  const start = css.indexOf(`${selector} {\n  color-scheme:`);
  if (start === -1) throw new Error(`no semantic block for ${selector}`);
  const block = css.slice(start, css.indexOf("}", start));
  const literals = block.matchAll(
    /--([a-z-]+):\s*oklch\(([0-9.]+) ([0-9.]+) ([0-9.]+)\);/g,
  );
  return {
    ...Object.fromEntries(
      [...block.matchAll(/--([a-z-]+):\s*var\(--([a-z]+-\d+)\);/g)]
        .filter(([, , paletteName]) => !paletteName.startsWith("l-"))
        .map(([, token, paletteName]) => [token, paletteColour(paletteName)]),
    ),
    ...Object.fromEntries(
      [...literals].map(([, token, lightness, chroma, hue]) => [
        token,
        { lightness: +lightness, chroma: +chroma, hue: +hue },
      ]),
    ),
    // Outline colours: the theme's lightness with each set's chroma and hue.
    ...Object.fromEntries(
      OUTLINE_SETS.flatMap((set) =>
        MARKS.map((mark) => [`${set} ${mark}`, markColour(block, set, mark)]),
      ),
    ),
  };
}

function markColour(themeBlock, set, mark) {
  const start = css.indexOf(`[data-outlines="${set}"] {`);
  const setBlock = css.slice(start, css.indexOf("}", start));
  const [, chroma, hue] = setBlock.match(
    new RegExp(`--mark-${mark}-hue: ([0-9.]+) ([0-9.]+);`),
  );
  const isYellow = setBlock.includes("var(--mark-lightness-yellow)");
  const suffix = mark !== "hinted" ? "" : isYellow ? "-yellow" : "-hinted";
  const [, value] = themeBlock.match(
    new RegExp(`--mark-lightness${suffix}:\\s*([^;]+);`),
  );
  const step = value.match(/var\(--(l-\d+)\)/);
  return {
    lightness: step ? numberVar(step[1]) : Number(value),
    chroma: Number(chroma),
    hue: Number(hue),
  };
}

// OKLCH → linear sRGB (clipped to the gamut) → WCAG relative luminance.
function luminance({ lightness, chroma, hue }) {
  const radians = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(radians);
  const b = chroma * Math.sin(radians);
  const long = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const medium = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clip = (value) => Math.min(1, Math.max(0, value));
  const red = clip(
    4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
  );
  const green = clip(
    -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
  );
  const blue = clip(
    -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first, second) {
  const [lighter, darker] = [luminance(first), luminance(second)].sort(
    (x, y) => y - x,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

let failures = 0;

// The chosen-dark and OS-dark blocks must define the same tokens.
const darkDeclarations = (selector) => {
  const start = css.indexOf(`${selector} {\n`);
  return css
    .slice(css.indexOf("{", start) + 1, css.indexOf("}", start))
    .replace(/\s+/g, " ")
    .trim();
};
if (
  darkDeclarations(':root[data-theme="dark"]') !==
  darkDeclarations(':root:not([data-theme="light"])')
) {
  failures++;
  console.log("FAIL the two dark blocks in globals.css differ");
}

for (const [theme, selector] of [
  ["light", ":root"],
  ["dark", ':root[data-theme="dark"]'],
]) {
  const tokens = semanticTokens(selector);
  console.log(`\n${theme}`);
  const markFloors = OUTLINE_SETS.flatMap((set) =>
    MARKS.flatMap((mark) =>
      MARK_FLOORS.map(([bg, floor]) => [`${set} ${mark}`, bg, floor]),
    ),
  );
  for (const [fg, bg, floor] of [...FLOORS, ...markFloors]) {
    const ratio = contrast(tokens[fg], tokens[bg]);
    const ok = ratio >= floor;
    if (!ok) failures++;
    console.log(
      `  ${ok ? "ok  " : "FAIL"} ${fg} on ${bg}: ${ratio.toFixed(2)} (≥ ${floor})`,
    );
  }
}
process.exit(failures ? 1 : 0);
