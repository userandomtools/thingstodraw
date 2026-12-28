import type {
  CatalogIndexEntry,
  CategoryId,
  Difficulty,
  DrawingMood,
  DrawingStyle,
} from "@/types/content";

export type FilterableDrawing = Pick<
  CatalogIndexEntry,
  | "id"
  | "category"
  | "difficulty"
  | "styles"
  | "moods"
  | "estimatedMinutes"
  | "verifiedMinutes"
>;

export interface GeneratorFilters {
  category: CategoryId | null;
  difficulty: Difficulty | null;
  style: DrawingStyle | null;
  mood: DrawingMood | null;
  maxMinutes: number | null;
}

export const EMPTY_GENERATOR_FILTERS: GeneratorFilters = {
  category: null,
  difficulty: null,
  style: null,
  mood: null,
  maxMinutes: null,
};

export const MAX_GENERATOR_HISTORY = 10;

export const TIME_BUCKETS = [5, 10, 20] as const;

export interface AvailableFilterOptions {
  categories: CategoryId[];
  difficulties: Difficulty[];
  styles: DrawingStyle[];
  moods: DrawingMood[];
  timeOptions: number[];
}

export interface GeneratorHistoryEntry {
  drawingId: string;
  filters: GeneratorFilters;
  isSurprise: boolean;
  surpriseOutsideFilters: boolean;
}

export interface GeneratorState {
  currentId: string;
  filters: GeneratorFilters;
  history: GeneratorHistoryEntry[];
  bagIds: string[];
  bagFilterKey: string;
  hasRolled: boolean;
  isSurprise: boolean;
  surpriseOutsideFilters: boolean;
}

export type GeneratorPresetId = "objects" | "easy" | "quick";

export interface GeneratorPreset {
  id: GeneratorPresetId;
  label: string;
  fragment: `#preset=${GeneratorPresetId}`;
  filters: GeneratorFilters;
}

export function cloneFilters(filters: GeneratorFilters): GeneratorFilters {
  return {
    category: filters.category,
    difficulty: filters.difficulty,
    style: filters.style,
    mood: filters.mood,
    maxMinutes: filters.maxMinutes,
  };
}

/**
 * Returns only generator presets supported by the active catalog pool.
 * Public mode with unverified drawing times naturally omits the 5-min preset.
 */
export function getAvailableGeneratorPresets(
  options: AvailableFilterOptions,
): GeneratorPreset[] {
  const presets: GeneratorPreset[] = [];
  if (options.categories.includes("objects")) {
    presets.push({
      id: "objects",
      label: "Random objects to draw",
      fragment: "#preset=objects",
      filters: { ...EMPTY_GENERATOR_FILTERS, category: "objects" },
    });
  }
  if (options.difficulties.includes("easy")) {
    presets.push({
      id: "easy",
      label: "Easy",
      fragment: "#preset=easy",
      filters: { ...EMPTY_GENERATOR_FILTERS, difficulty: "easy" },
    });
  }
  if (options.timeOptions.includes(5)) {
    presets.push({
      id: "quick",
      label: "Short sketch (5 min)",
      fragment: "#preset=quick",
      filters: { ...EMPTY_GENERATOR_FILTERS, maxMinutes: 5 },
    });
  }
  return presets;
}

/**
 * Strictly validates a URL hash fragment (e.g. `#preset=objects`) against
 * supported presets in the active pool. Invalid or unsupported fragments
 * return `null` safely without throwing or mutating state.
 */
export function parsePresetFragment(
  hash: string | null | undefined,
  options: AvailableFilterOptions,
): GeneratorPreset | null {
  if (!hash) return null;
  const normalized = hash.trim().replace(/^#/, "");
  const match = /^preset=(objects|easy|quick)$/.exec(normalized);
  if (!match) return null;
  const presetId = match[1] as GeneratorPresetId;
  return (
    getAvailableGeneratorPresets(options).find((p) => p.id === presetId) ?? null
  );
}

export function getFilterKey(filters: GeneratorFilters): string {
  return [
    filters.category ?? "any",
    filters.difficulty ?? "any",
    filters.style ?? "any",
    filters.mood ?? "any",
    filters.maxMinutes ?? "any",
  ].join("|");
}

export function countActiveFilters(filters: GeneratorFilters): number {
  let count = 0;
  if (filters.category !== null) count += 1;
  if (filters.difficulty !== null) count += 1;
  if (filters.style !== null) count += 1;
  if (filters.mood !== null) count += 1;
  if (filters.maxMinutes !== null) count += 1;
  return count;
}

export function matchesGeneratorFilters(
  drawing: FilterableDrawing,
  filters: GeneratorFilters,
  options: { requireVerifiedTime?: boolean } = {},
): boolean {
  const { requireVerifiedTime = false } = options;

  if (filters.category !== null && drawing.category !== filters.category) {
    return false;
  }
  if (
    filters.difficulty !== null &&
    drawing.difficulty !== filters.difficulty
  ) {
    return false;
  }
  if (filters.style !== null && !drawing.styles.includes(filters.style)) {
    return false;
  }
  if (filters.mood !== null && !drawing.moods.includes(filters.mood)) {
    return false;
  }
  if (filters.maxMinutes !== null) {
    if (requireVerifiedTime) {
      if (drawing.verifiedMinutes === null) return false;
      if (drawing.verifiedMinutes > filters.maxMinutes) return false;
    } else if (drawing.estimatedMinutes > filters.maxMinutes) {
      return false;
    }
  }
  return true;
}

export function filterGeneratorDrawings<T extends FilterableDrawing>(
  pool: readonly T[],
  filters: GeneratorFilters,
  options: { requireVerifiedTime?: boolean } = {},
): T[] {
  return pool.filter((drawing) =>
    matchesGeneratorFilters(drawing, filters, options),
  );
}

/**
 * Returns only filter values that are actually present in the provided pool.
 * When `requireVerifiedTime` is true (public mode), time buckets only appear
 * if at least one drawing has a verified drawing time within that bucket.
 */
export function getAvailableFilterOptions(
  pool: readonly FilterableDrawing[],
  options: { requireVerifiedTime?: boolean } = {},
): AvailableFilterOptions {
  const { requireVerifiedTime = false } = options;
  const categorySet = new Set<CategoryId>();
  const difficultySet = new Set<Difficulty>();
  const styleSet = new Set<DrawingStyle>();
  const moodSet = new Set<DrawingMood>();

  for (const drawing of pool) {
    categorySet.add(drawing.category);
    difficultySet.add(drawing.difficulty);
    drawing.styles.forEach((s) => styleSet.add(s));
    drawing.moods.forEach((m) => moodSet.add(m));
  }

  const difficultyOrder: Difficulty[] = ["easy", "medium", "hard"];
  const styleOrder: DrawingStyle[] = [
    "doodle",
    "line-art",
    "colored-pencil",
    "sketch",
    "shaded",
  ];
  const moodOrder: DrawingMood[] = [
    "calm",
    "playful",
    "cozy",
    "curious",
    "adventurous",
  ];

  const timeOptions: number[] = [];
  let prevBucketSignature = "";
  for (const limit of TIME_BUCKETS) {
    const matchingIds = pool
      .filter((drawing) =>
        requireVerifiedTime
          ? drawing.verifiedMinutes !== null && drawing.verifiedMinutes <= limit
          : drawing.estimatedMinutes <= limit,
      )
      .map((drawing) => drawing.id)
      .sort();
    if (matchingIds.length === 0) continue;
    const signature = matchingIds.join("\0");
    if (signature === prevBucketSignature) continue;
    prevBucketSignature = signature;
    timeOptions.push(limit);
  }

  return {
    categories: Array.from(categorySet),
    difficulties: difficultyOrder.filter((d) => difficultySet.has(d)),
    styles: styleOrder.filter((s) => styleSet.has(s)),
    moods: moodOrder.filter((m) => moodSet.has(m)),
    timeOptions,
  };
}

/**
 * Fisher-Yates shuffle returning a new array.
 */
export function shuffleIds(
  ids: readonly string[],
  rng: () => number = Math.random,
): string[] {
  const next = [...ids];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const clampedJ = Math.min(j, i);
    [next[i], next[clampedJ]] = [next[clampedJ], next[i]];
  }
  return next;
}

/**
 * Pushes a snapshot onto session history while keeping at most `max` entries.
 */
export function pushHistory(
  history: readonly GeneratorHistoryEntry[],
  entry: GeneratorHistoryEntry,
  max: number = MAX_GENERATOR_HISTORY,
): GeneratorHistoryEntry[] {
  const snapshot: GeneratorHistoryEntry = {
    drawingId: entry.drawingId,
    filters: cloneFilters(entry.filters),
    isSurprise: entry.isSurprise,
    surpriseOutsideFilters: entry.surpriseOutsideFilters,
  };
  return [...history, snapshot].slice(-max);
}

export function createInitialGeneratorState(
  initialDrawingId: string,
  initialFilters: GeneratorFilters = EMPTY_GENERATOR_FILTERS,
): GeneratorState {
  const cloned = cloneFilters(initialFilters);
  return {
    currentId: initialDrawingId,
    filters: cloned,
    history: [],
    bagIds: [],
    bagFilterKey: getFilterKey(cloned),
    hasRolled: false,
    isSurprise: false,
    surpriseOutsideFilters: false,
  };
}

/**
 * Rolls the next drawing from a shuffled pool without replacement until the
 * matching pool is exhausted, avoiding repeating `currentId` immediately
 * whenever more than one eligible drawing exists.
 */
export function rollNextDrawing<T extends FilterableDrawing>(
  state: GeneratorState,
  pool: readonly T[],
  filters: GeneratorFilters,
  rng: () => number = Math.random,
  options: { requireVerifiedTime?: boolean } = {},
): GeneratorState {
  const committed = cloneFilters(filters);
  const eligible = filterGeneratorDrawings(pool, committed, options);
  if (eligible.length === 0) {
    return {
      ...state,
      filters: committed,
      bagIds: [],
      bagFilterKey: getFilterKey(committed),
      isSurprise: false,
      surpriseOutsideFilters: false,
    };
  }

  const filterKey = getFilterKey(committed);
  const eligibleIds = eligible.map((d) => d.id);
  const eligibleSet = new Set(eligibleIds);

  let nextBag =
    state.bagFilterKey === filterKey
      ? state.bagIds.filter((id) => eligibleSet.has(id) && id !== state.currentId)
      : [];

  if (nextBag.length === 0) {
    const refillSource =
      eligibleIds.length > 1
        ? eligibleIds.filter((id) => id !== state.currentId)
        : eligibleIds;
    nextBag = shuffleIds(refillSource, rng);
  }

  const [pickedId, ...remainingBag] = nextBag;
  if (!pickedId) return state;

  const nextHistory =
    pickedId !== state.currentId
      ? pushHistory(state.history, {
          drawingId: state.currentId,
          filters: state.filters,
          isSurprise: state.isSurprise,
          surpriseOutsideFilters: state.surpriseOutsideFilters,
        })
      : state.history;

  return {
    currentId: pickedId,
    filters: committed,
    history: nextHistory,
    bagIds: remainingBag,
    bagFilterKey: filterKey,
    hasRolled: true,
    isSurprise: false,
    surpriseOutsideFilters: false,
  };
}

/**
 * Picks any drawing from the full pool regardless of active filters and marks
 * whether the picked result falls outside the user's current selections.
 */
export function rollSurpriseDrawing<T extends FilterableDrawing>(
  state: GeneratorState,
  pool: readonly T[],
  filters: GeneratorFilters,
  rng: () => number = Math.random,
  options: { requireVerifiedTime?: boolean } = {},
): GeneratorState {
  if (pool.length === 0) return state;

  const committed = cloneFilters(filters);
  const candidates =
    pool.length > 1
      ? pool.filter((d) => d.id !== state.currentId)
      : [...pool];
  const index = Math.min(
    Math.floor(rng() * candidates.length),
    candidates.length - 1,
  );
  const picked = candidates[index];
  if (!picked) return state;

  const outsideFilters =
    countActiveFilters(committed) > 0 &&
    !matchesGeneratorFilters(picked, committed, options);

  const nextHistory =
    picked.id !== state.currentId
      ? pushHistory(state.history, {
          drawingId: state.currentId,
          filters: state.filters,
          isSurprise: state.isSurprise,
          surpriseOutsideFilters: state.surpriseOutsideFilters,
        })
      : state.history;

  return {
    ...state,
    currentId: picked.id,
    filters: committed,
    history: nextHistory,
    hasRolled: true,
    isSurprise: true,
    surpriseOutsideFilters: outsideFilters,
  };
}

/**
 * Restores the previous snapshot coherently (drawing ID, committed filters,
 * and surprise flags) while preserving the bag if the restored filter key
 * still matches.
 */
export function stepBackHistory(state: GeneratorState): GeneratorState {
  if (state.history.length === 0) return state;
  const previous = state.history[state.history.length - 1];
  const restoredFilters = cloneFilters(previous.filters);
  const restoredKey = getFilterKey(restoredFilters);

  return {
    ...state,
    currentId: previous.drawingId,
    filters: restoredFilters,
    history: state.history.slice(0, -1),
    bagIds: state.bagFilterKey === restoredKey ? state.bagIds : [],
    bagFilterKey: restoredKey,
    isSurprise: previous.isSurprise,
    surpriseOutsideFilters: previous.surpriseOutsideFilters,
  };
}
