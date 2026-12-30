// Checks the design tokens' contrast floors (ticket 007) in both themes.
// Reads the palette and semantic tokens from src/app/globals.css, so it stays in step.
// Usage: npm run check:contrast
import { readFileSync } from "node:fs";

const css = readFileSync(
  new URL("../src/app/globals.css", import.meta.url),
  "utf8",
);

// The colours a player can pick. Far ones only colour hints. Close ones also mark reveals on the
// page, and colour their counts in the surface panels.
const COLOURS = [...css.matchAll(/^  --far-([a-z]+):/gm)].map(
  ([, name]) => name,
);

// Minimum contrast per [foreground, background] token pair.
const FLOORS = [
  ...["text", "text-muted"].flatMap((fg) =>
    ["bg", "surface", "surface-raised"].map((bg) => [fg, bg, 4.5]),
  ),
  ["accent-contrast", "accent", 4.5],
  // Hints sit in word boxes (surface-raised); the faintest must stay legible.
  ...[...new Set(COLOURS)].flatMap((name) => [
    [`far-${name}`, "surface-raised", 3],
    [`close-${name}`, "surface-raised", 4.5],
    [`close-${name}`, "surface", 4.5],
    [`close-${name}`, "bg", 3],
  ]),
  ...["border", "accent", "success", "warning", "danger"].flatMap((fg) =>
    ["bg", "surface"].map((bg) => [fg, bg, 3]),
  ),
];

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
    /--([a-z-]+):\s*oklch\(([0-9.]+) ([0-9.]+) ([0-9.]+|none)\);/g,
  );
  return {
    ...Object.fromEntries(
      [...block.matchAll(/--([a-z-]+):\s*var\(--([a-z]+-\d+)\);/g)].map(
        ([, token, paletteName]) => [token, paletteColour(paletteName)],
      ),
    ),
    ...Object.fromEntries(
      [...literals].map(([, token, lightness, chroma, hue]) => [
        token,
        {
          lightness: +lightness,
          chroma: +chroma,
          hue: hue === "none" ? 0 : +hue,
        },
      ]),
    ),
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
  for (const [fg, bg, floor] of FLOORS) {
    const ratio = contrast(tokens[fg], tokens[bg]);
    const ok = ratio >= floor;
    if (!ok) failures++;
    console.log(
      `  ${ok ? "ok  " : "FAIL"} ${fg} on ${bg}: ${ratio.toFixed(2)} (≥ ${floor})`,
    );
  }
}
process.exit(failures ? 1 : 0);
