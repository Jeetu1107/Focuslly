// Extract tasks from raw text. Splits on newlines, filters out empties,
// strips leading bullets/dashes/stars/numbers, and keeps non-trivial lines.
export function extractTasksFromText(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^[\s\u2022\-\*\+·•]+\s*/, "")
        .replace(/^\d+[.)]\s*/, "")
        .replace(/\[[ x]\]\s*/i, "")
        .trim(),
    )
    .filter((line) => line.length >= 2 && line.length < 500);
}
