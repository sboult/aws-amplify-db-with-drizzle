import type { EmojiCount } from "./emojis";

export const CLOUD_WIDTH = 600;
export const CLOUD_HEIGHT = 340;

export type CloudEmoji = EmojiCount & { x: number; y: number; size: number };

// Deterministic spiral packing: larger emoji sit near the center, and bounding
// squares keep the smaller emoji from overlapping them. Coordinates use a
// fixed SVG viewBox so the entire cloud scales together on smaller screens.
export function layoutCloud(rows: EmojiCount[]): CloudEmoji[] {
  const sorted = [...rows].sort((a, b) => b.count - a.count || a.emoji.localeCompare(b.emoji));
  const maximum = Math.max(1, ...sorted.map((row) => row.count));
  for (let scale = 1; scale > 0.3; scale *= 0.9) {
    const placed: CloudEmoji[] = [];
    for (const row of sorted) {
      const size = (28 + 60 * Math.sqrt(row.count / maximum)) * scale;
      let location: CloudEmoji | undefined;
      for (let step = 0; step < 14000; step++) {
        const angle = step * 2.3999632297;
        const radius = 3 * Math.sqrt(step);
        const x = Math.cos(angle) * radius * 1.25;
        const y = Math.sin(angle) * radius * 0.85;
        const half = size / 2 + 6;
        if (Math.abs(x) + half > CLOUD_WIDTH / 2 - 16 || Math.abs(y) + half > CLOUD_HEIGHT / 2 - 16) continue;
        if (placed.some((other) =>
          Math.abs(x - other.x) < (size + other.size) / 2 + 10 &&
          Math.abs(y - other.y) < (size + other.size) / 2 + 10,
        )) continue;
        location = { ...row, x, y, size };
        break;
      }
      if (!location) break;
      placed.push(location);
    }
    if (placed.length !== sorted.length) continue;
    if (!placed.length) return [];
    const centerX = (Math.min(...placed.map((row) => row.x - row.size / 2)) +
      Math.max(...placed.map((row) => row.x + row.size / 2))) / 2;
    const centerY = (Math.min(...placed.map((row) => row.y - row.size / 2)) +
      Math.max(...placed.map((row) => row.y + row.size / 2))) / 2;
    return placed.map((row) => ({ ...row, x: row.x - centerX + CLOUD_WIDTH / 2, y: row.y - centerY + CLOUD_HEIGHT / 2 }));
  }
  return [];
}
