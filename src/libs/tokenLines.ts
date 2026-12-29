import { LayoutToken } from "./gameTypes";

export type LinePart =
  | { kind: "text"; tokenId: number; text: string }
  | { kind: "word"; tokenId: number };

/**
 * Splits tokens into the song's own lines, so they can be spaced apart from wrapped ones. Line
 * breaks arrive inside formatting tokens (`",\n"`); an empty line is a gap between verses.
 * Spaces aren't sent, so a word straight after another word gets one in front.
 */
export function splitIntoLines(tokens: LayoutToken[]): LinePart[][] {
  const lines: LinePart[][] = [[]];

  tokens.forEach((token, index) => {
    const tokenId = token.token_id;
    if (token.token_type === "word") {
      const line = lines[lines.length - 1];
      if (index > 0 && tokens[index - 1].token_type === "word")
        line.push({ kind: "text", tokenId, text: " " });
      line.push({ kind: "word", tokenId });
      return;
    }
    token.content.split(/\r?\n/).forEach((text, segment) => {
      if (segment > 0) lines.push([]);
      if (text !== "")
        lines[lines.length - 1].push({ kind: "text", tokenId, text });
    });
  });

  return lines;
}
