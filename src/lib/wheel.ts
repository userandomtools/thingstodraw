import type { CatalogIndexEntry } from "@/types/content";

export const DEFAULT_WHEEL_IDS: readonly string[] = [
  "sleepy-tabby-cat",
  "daisy-teacup",
  "spotted-mushroom",
  "smiling-strawberry",
  "ringed-planet",
  "pocket-dragon",
];

export const MAX_WHEEL_ENTRIES = 12;
export const MIN_WHEEL_PLAYERS = 2;
export const MAX_WHEEL_PLAYERS = 8;

/**
 * Sketchbook palette segment fills verified for strong contrast against
 * dark indigo (`#222849`) labels.
 */
export const WHEEL_SEGMENT_COLORS: readonly string[] = [
  "#d9f2e8", // mint
  "#ffcb59", // yellow
  "#e6e6fe", // lavender
  "#ffad95", // coral
  "#fff3d6", // warm cream
  "#cdebe2", // soft teal
];

export interface WheelHistorySnapshot {
  shortlistIds: string[];
  winnerId: string | null;
  playerIndex: number;
}

/**
 * Selects up to `limit` starter published drawing IDs, preferring
 * `DEFAULT_WHEEL_IDS` and backfilling across distinct categories without
 * duplicates. Draft or missing IDs are never returned.
 */
export function buildDefaultWheelShortlist(
  catalogIndex: readonly Pick<CatalogIndexEntry, "id" | "category">[],
  limit: number = DEFAULT_WHEEL_IDS.length,
): string[] {
  const available = new Set(catalogIndex.map((d) => d.id));
  const picked: string[] = [];
  const seen = new Set<string>();

  for (const id of DEFAULT_WHEEL_IDS) {
    if (picked.length >= limit) return picked;
    if (available.has(id) && !seen.has(id)) {
      seen.add(id);
      picked.push(id);
    }
  }

  // Backfill across categories not yet represented
  const usedCats = new Set<string>(
    catalogIndex.filter((d) => seen.has(d.id)).map((d) => d.category),
  );
  for (const entry of catalogIndex) {
    if (picked.length >= limit) return picked;
    if (seen.has(entry.id) || usedCats.has(entry.category)) continue;
    seen.add(entry.id);
    usedCats.add(entry.category);
    picked.push(entry.id);
  }
  for (const entry of catalogIndex) {
    if (picked.length >= limit) return picked;
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    picked.push(entry.id);
  }
  return picked;
}

/**
 * Picks the winning segment index once before any animation starts.
 */
export function pickWheelWinner(
  itemCount: number,
  rng: () => number = Math.random,
): number | null {
  if (itemCount <= 0) return null;
  if (itemCount === 1) return 0;
  const raw = Math.floor(rng() * itemCount);
  return Math.max(0, Math.min(itemCount - 1, raw));
}

/**
 * Computes the absolute next CSS rotation angle (clockwise, degrees) so that
 * segment `winnerIndex`'s center aligns dead-center under the fixed top
 * pointer (12 o'clock / 0°).
 *
 * Segment `i` occupies `[i * step, (i + 1) * step]` measured clockwise from
 * 12 o'clock before rotation. After rotating the wheel clockwise by `angle`,
 * segment `i`'s center sits at `(center + angle) mod 360`. Setting that to
 * `0 mod 360` yields `desiredMod = (360 - center) mod 360`.
 */
export function computeWheelTargetRotation(
  currentRotation: number,
  winnerIndex: number,
  itemCount: number,
  fullSpins: number = 5,
): number {
  if (itemCount <= 0) return currentRotation;
  const safeIndex = ((winnerIndex % itemCount) + itemCount) % itemCount;
  const sliceAngle = 360 / itemCount;
  const winnerCenter = safeIndex * sliceAngle + sliceAngle / 2;
  const desiredMod = (360 - (winnerCenter % 360)) % 360;
  const currentMod = ((currentRotation % 360) + 360) % 360;
  const delta = (desiredMod - currentMod + 360) % 360;
  const spins = itemCount === 1 ? 1 : Math.max(1, fullSpins);
  return currentRotation + spins * 360 + delta;
}

/**
 * Truncates long segment labels for crisp display inside SVG wedges while
 * preserving the full title in the editable text list and winner card.
 */
export function truncateWheelLabel(label: string, maxChars: number = 14): string {
  const clean = label.trim().replace(/\s+/g, " ");
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}
