/**
 * Scrolls an element into view cleanly below the sticky header while
 * respecting `prefers-reduced-motion`. When `onlyIfOutsideViewport` is true,
 * skips scrolling if the element is already comfortably visible on screen.
 */
export function scrollElementToResults(
  el: HTMLElement | null,
  options: { onlyIfOutsideViewport?: boolean; headerOffset?: number } = {},
): void {
  if (!el || typeof window === "undefined") return;
  const defaultOffset = window.innerWidth < 768 ? 72 : 88;
  const { onlyIfOutsideViewport = false, headerOffset = defaultOffset } =
    options;

  if (onlyIfOutsideViewport) {
    const rect = el.getBoundingClientRect();
    const visibleTop = rect.top >= headerOffset;
    const visibleBottom = rect.bottom <= window.innerHeight;
    if (visibleTop && visibleBottom) return;
  }

  const reduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const top = Math.max(
    0,
    window.scrollY + el.getBoundingClientRect().top - headerOffset,
  );
  window.scrollTo({
    top,
    behavior: reduced ? "auto" : "smooth",
  });
}
