import type {
  CategoryId,
  Difficulty,
  DrawingMood,
  DrawingStyle,
  PublicDrawingCard,
} from "@/types/content";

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

export interface GeneratorState {
  currentId: string;
  history: string[];
  bagIds: string[];
  bagFilterKey: string;
  hasRolled: boolean;
  isSurprise: boolean;
  surpriseOutsideFilters: boolean;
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
  drawing: PublicDrawingCard,
  filters: GeneratorFilters,
): boolean {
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
  if (
    filters.maxMinutes !== null &&
    drawing.estimatedMinutes > filters.maxMinutes
  ) {
    return false;
  }
  return true;
}

export function filterGeneratorDrawings<T extends PublicDrawingCard>(
  pool: readonly T[],
  filters: GeneratorFilters,
): T[] {
  return pool.filter((drawing) => matchesGeneratorFilters(drawing, filters));
}

/**
 * Returns only filter values that are actually present in the provided pool.
 */
export function getAvailableFilterOptions(
  pool: readonly PublicDrawingCard[],
): AvailableFilterOptions {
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

  const timeOptions = TIME_BUCKETS.filter((limit) =>
    pool.some((drawing) => drawing.estimatedMinutes <= limit),
  );

  return {
    categories: Array.from(categorySet),
    difficulties: difficultyOrder.filter((d) => difficultySet.has(d)),
    styles: styleOrder.filter((s) => styleSet.has(s)),
    moods: moodOrder.filter((m) => moodSet.has(m)),
    timeOptions: [...timeOptions],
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
 * Pushes a drawing id onto session history while keeping at most `max` entries.
 */
export function pushHistory(
  history: readonly string[],
  drawingId: string,
  max: number = MAX_GENERATOR_HISTORY,
): string[] {
  return [...history, drawingId].slice(-max);
}

export function createInitialGeneratorState(
  initialDrawingId: string,
): GeneratorState {
  return {
    currentId: initialDrawingId,
    history: [],
    bagIds: [],
    bagFilterKey: getFilterKey(EMPTY_GENERATOR_FILTERS),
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
export function rollNextDrawing<T extends PublicDrawingCard>(
  state: GeneratorState,
  pool: readonly T[],
  filters: GeneratorFilters,
  rng: () => number = Math.random,
): GeneratorState {
  const eligible = filterGeneratorDrawings(pool, filters);
  if (eligible.length === 0) {
    return {
      ...state,
      bagIds: [],
      bagFilterKey: getFilterKey(filters),
      isSurprise: false,
      surpriseOutsideFilters: false,
    };
  }

  const filterKey = getFilterKey(filters);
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
      ? pushHistory(state.history, state.currentId)
      : state.history;

  return {
    currentId: pickedId,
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
export function rollSurpriseDrawing<T extends PublicDrawingCard>(
  state: GeneratorState,
  pool: readonly T[],
  filters: GeneratorFilters,
  rng: () => number = Math.random,
): GeneratorState {
  if (pool.length === 0) return state;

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
    countActiveFilters(filters) > 0 && !matchesGeneratorFilters(picked, filters);

  const nextHistory =
    picked.id !== state.currentId
      ? pushHistory(state.history, state.currentId)
      : state.history;

  return {
    ...state,
    currentId: picked.id,
    history: nextHistory,
    hasRolled: true,
    isSurprise: true,
    surpriseOutsideFilters: outsideFilters,
  };
}

export function stepBackHistory(state: GeneratorState): GeneratorState {
  if (state.history.length === 0) return state;
  const previousId = state.history[state.history.length - 1];
  return {
    ...state,
    currentId: previousId,
    history: state.history.slice(0, -1),
    isSurprise: false,
    surpriseOutsideFilters: false,
  };
}
