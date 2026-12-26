/* Hallmark · component: pagination · genre: playful · theme: sketchbook-v1
 * states: default · hover · focus · active · disabled
 * contrast: pass (uses locked ink/teal/surface/border tokens)
 */
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { PaginationWindowItem } from "@/lib/pagination";

export interface CrawlablePaginationProps {
  currentPage: number;
  totalPages: number;
  prevHref: string | null;
  nextHref: string | null;
  pageLinks: readonly PaginationWindowItem[];
  /** Descriptive landmark label, e.g. "Animals drawing pages". */
  label?: string;
  className?: string;
}

/**
 * Server-renderable crawlable pagination built from ordinary `<Link>` anchors.
 * Works cleanly with zero client JavaScript, keeps single-line controls, and
 * enforces 44px touch targets on compact viewports.
 */
export function CrawlablePagination({
  currentPage,
  totalPages,
  prevHref,
  nextHref,
  pageLinks,
  label = "Pagination",
  className,
}: CrawlablePaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label={label}
      className={cn(
        "flex flex-col items-center gap-3 pt-2",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        {prevHref ? (
          <Link
            href={prevHref}
            rel="prev"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-button-sm border border-border bg-surface px-3.5 text-sm font-bold whitespace-nowrap text-ink shadow-subtle transition-colors [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted active:translate-y-px"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>Previous</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-button-sm border border-border/60 bg-paper-muted/60 px-3.5 text-sm font-bold whitespace-nowrap text-ink-secondary/60"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>Previous</span>
          </span>
        )}

        <ul
          role="list"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {pageLinks.map((item) => {
            if (item.kind === "ellipsis") {
              return (
                <li
                  key={item.key}
                  aria-hidden="true"
                  className="inline-flex min-h-11 min-w-7 items-center justify-center text-sm font-bold text-ink-secondary"
                >
                  …
                </li>
              );
            }

            return (
              <li key={item.page}>
                <Link
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  aria-label={`Page ${item.page}`}
                  className={cn(
                    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-button-sm border px-2.5 text-sm font-extrabold whitespace-nowrap transition-colors active:translate-y-px",
                    item.current
                      ? "border-teal bg-teal text-on-teal shadow-subtle"
                      : "border-border bg-surface text-ink [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted",
                  )}
                >
                  {item.page}
                </Link>
              </li>
            );
          })}
        </ul>

        {nextHref ? (
          <Link
            href={nextHref}
            rel="next"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-button-sm border border-border bg-surface px-3.5 text-sm font-bold whitespace-nowrap text-ink shadow-subtle transition-colors [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted active:translate-y-px"
          >
            <span>Next</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-button-sm border border-border/60 bg-paper-muted/60 px-3.5 text-sm font-bold whitespace-nowrap text-ink-secondary/60"
          >
            <span>Next</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>

      <p className="text-xs font-semibold text-ink-secondary">
        Page {currentPage} of {totalPages}
      </p>
    </nav>
  );
}
