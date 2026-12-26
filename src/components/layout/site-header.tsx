"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Heart, Menu, Search, Sparkles, X } from "lucide-react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/cn";
import {
  FEATURE_FLAGS,
  HEADER_CTA,
  type NavLinkItem,
} from "@/lib/navigation";
import { BrandMark } from "./brand-mark";

export interface SiteHeaderProps {
  navItems?: readonly NavLinkItem[];
  savedCount?: number;
  onOpenSearch?: () => void;
  onOpenSaved?: () => void;
}

/**
 * Lightweight, responsive global header with inline pencil mark, active
 * section anchors, header search trigger, saved drawings trigger, and
 * accessible mobile menu.
 */
export function SiteHeader({
  navItems = [],
  savedCount = 0,
  onOpenSearch,
  onOpenSaved,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (menuOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setMenuOpen(false);
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper">
      <Container className="flex h-[60px] items-center justify-between gap-2 sm:gap-3 md:h-[72px]">
        <Link
          href="/"
          className="inline-flex min-w-0 shrink items-center gap-2 rounded-button-sm py-1 text-ink transition-opacity [@media(hover:hover)]:hover:opacity-85"
        >
          <BrandMark />
          <span className="font-display text-[15px] leading-5 font-extrabold tracking-[-0.015em] whitespace-nowrap sm:text-[17px]">
            Things to Draw<span className="hidden min-[410px]:inline"> Today</span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="inline-flex min-h-10 items-center rounded-button-sm px-3 text-sm font-bold whitespace-nowrap text-ink-secondary transition-colors [@media(hover:hover)]:hover:bg-paper-muted [@media(hover:hover)]:hover:text-ink active:bg-paper-active lg:px-3.5"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {FEATURE_FLAGS.search && onOpenSearch && (
            <button
              type="button"
              aria-label="Search drawings"
              onClick={onOpenSearch}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-button-sm border border-border bg-surface text-ink transition-colors [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted active:bg-paper-active md:size-11"
            >
              <Search className="size-4 sm:size-5" aria-hidden="true" />
            </button>
          )}

          {onOpenSaved && (
            <button
              type="button"
              aria-label={
                savedCount > 0
                  ? `Open saved drawings (${savedCount})`
                  : "Open saved drawings"
              }
              onClick={onOpenSaved}
              className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-button-sm border border-border bg-surface text-ink transition-colors [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted active:bg-paper-active md:size-11"
            >
              <Heart
                className={cn(
                  "size-4 sm:size-5",
                  savedCount > 0 && "fill-coral text-ink",
                )}
                aria-hidden="true"
              />
              {savedCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-5 items-center justify-center rounded-pill bg-teal px-1 text-[10px] leading-5 font-extrabold text-on-teal">
                  {savedCount}
                </span>
              )}
            </button>
          )}

          <Link
            href={HEADER_CTA.href}
            className={cn(
              "hidden min-h-11 items-center justify-center gap-2 rounded-button border-[1.5px] border-transparent bg-teal px-4 text-sm font-bold whitespace-nowrap text-on-teal shadow-[var(--shadow-button-primary)] transition-[background-color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] lg:inline-flex",
              "[@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:bg-teal-hover [@media(hover:hover)]:hover:shadow-button-hover",
              "active:translate-y-px active:bg-teal-active active:shadow-none",
            )}
          >
            <Sparkles className="size-4 shrink-0" aria-hidden="true" />
            <span>{HEADER_CTA.label}</span>
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-button-sm border border-border bg-surface text-ink transition-colors [@media(hover:hover)]:hover:bg-paper-muted active:bg-paper-active md:hidden"
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {menuOpen && (
        <div
          id={menuId}
          role="dialog"
          aria-modal="false"
          aria-label="Site navigation"
          className="border-t border-border bg-surface shadow-card md:hidden"
        >
          <Container className="flex flex-col gap-3 py-4">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="font-display text-sm font-extrabold text-ink">
                Browse
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
                className="inline-flex size-10 items-center justify-center rounded-button-sm text-ink-secondary [@media(hover:hover)]:hover:bg-paper-muted [@media(hover:hover)]:hover:text-ink"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-button-sm px-3 text-base font-bold text-ink [@media(hover:hover)]:hover:bg-paper-muted active:bg-paper-active"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <Link
              href={HEADER_CTA.href}
              onClick={() => setMenuOpen(false)}
              className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-teal px-5 text-base font-bold whitespace-nowrap text-on-teal shadow-[var(--shadow-button-primary)] active:bg-teal-active"
            >
              <Sparkles className="size-4 shrink-0" aria-hidden="true" />
              <span>{HEADER_CTA.label}</span>
            </Link>
          </Container>
        </div>
      )}
    </header>
  );
}
