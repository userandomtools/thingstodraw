/**
 * Privacy-conscious analytics abstraction for ThingsToDrawToday.com.
 *
 * Third-party delivery stays disabled until explicitly enabled via
 * `NEXT_PUBLIC_ANALYTICS_ENABLED=true`, consent is granted, and a transport
 * adapter is registered. Raw search query strings are never included.
 */

export type AnalyticsEventName =
  | "discovery_view"
  | "roll_request"
  | "roll_result"
  | "filter_apply"
  | "category_select"
  | "drawing_open"
  | "step_reveal"
  | "related_drawing_click"
  | "search_complete"
  | "zero_results"
  | "save_drawing"
  | "remove_saved_drawing"
  | "challenge_start"
  | "guide_open";

export interface AnalyticsEventMap {
  discovery_view: { surface: string; itemCount?: number };
  roll_request: { surface: string; hasFilters: boolean; isSurprise?: boolean };
  roll_result: { drawingId: string; category: string; outsideFilters?: boolean };
  filter_apply: { surface: string; filterKey: string; activeCount: number };
  category_select: { categoryId: string; resultCount: number };
  drawing_open: { drawingId: string; source: string };
  step_reveal: { drawingId: string; step: number };
  related_drawing_click: { fromDrawingId: string; toDrawingId: string };
  search_complete: { queryLength: number; resultCount: number; hasMatches: boolean };
  zero_results: { surface: "search" | "generator" | "gallery"; queryLength?: number; activeFilterCount?: number };
  save_drawing: { drawingId: string; source: string };
  remove_saved_drawing: { drawingId: string; source: string };
  challenge_start: { challengeId: string; drawingId: string };
  guide_open: { guideId: string; source: string };
}

export type AnalyticsAdapter = <E extends AnalyticsEventName>(
  event: E,
  payload: AnalyticsEventMap[E],
) => void;

const DEDUPE_WINDOW_MS = 1500;
const recentEvents = new Map<string, number>();

let activeAdapter: AnalyticsAdapter | null = null;
let consentGranted = false;

export function registerAnalyticsAdapter(adapter: AnalyticsAdapter | null): void {
  activeAdapter = adapter;
}

export function setAnalyticsConsent(granted: boolean): void {
  consentGranted = granted;
}

export function isAnalyticsEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true" &&
    consentGranted &&
    activeAdapter !== null
  );
}

/**
 * Emits a deduplicated, privacy-safe event when analytics is explicitly
 * configured and consented. Returns `true` when forwarded to an adapter.
 */
export function trackEvent<E extends AnalyticsEventName>(
  event: E,
  payload: AnalyticsEventMap[E],
  options: { now?: number; dedupeKey?: string } = {},
): boolean {
  const now = options.now ?? Date.now();
  const key = options.dedupeKey ?? `${event}:${JSON.stringify(payload)}`;
  const previous = recentEvents.get(key);

  if (previous !== undefined && now - previous < DEDUPE_WINDOW_MS) {
    return false;
  }

  recentEvents.set(key, now);

  // Prune stale entries opportunistically
  if (recentEvents.size > 100) {
    for (const [entryKey, timestamp] of recentEvents) {
      if (now - timestamp >= DEDUPE_WINDOW_MS) {
        recentEvents.delete(entryKey);
      }
    }
  }

  if (!isAnalyticsEnabled() || !activeAdapter) {
    return false;
  }

  activeAdapter(event, payload);
  return true;
}

export function resetAnalyticsStateForTests(): void {
  recentEvents.clear();
  activeAdapter = null;
  consentGranted = false;
}
