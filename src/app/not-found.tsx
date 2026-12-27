import Link from "next/link";
import { ArrowLeft, Dices } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { Container } from "@/components/ui/container";
import { resolveContentMode } from "@/lib/content-mode";
import { isHrefEnabled } from "@/lib/route-registry";

const COLLECTION_SUGGESTIONS = [
  { label: "Easy Things to Draw", href: "/easy-things-to-draw" },
  { label: "Cute Things to Draw", href: "/cute-things-to-draw" },
  { label: "Animals to Draw", href: "/animals-to-draw" },
  { label: "Objects to Draw", href: "/objects-to-draw" },
] as const;

export default function NotFound() {
  const mode = resolveContentMode();
  const suggestions = COLLECTION_SUGGESTIONS.filter((item) =>
    isHrefEnabled(item.href, mode),
  );

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper px-4 py-16 text-ink">
      <Container size="narrow" className="flex flex-col items-center gap-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-button-sm text-ink"
        >
          <BrandMark />
          <span className="font-display text-lg font-extrabold tracking-[-0.015em]">
            Things to Draw Today
          </span>
        </Link>

        <div className="flex w-full flex-col items-center gap-3 rounded-card-lg border border-border bg-surface p-8 shadow-card sm:p-10">
          <p className="font-display text-sm font-extrabold tracking-[0.06em] text-teal uppercase">
            Page Not Found · 404
          </p>
          <h1 className="font-display font-extrabold text-ink">
            That page wandered off the sketchbook
          </h1>
          <p className="max-w-[44ch] text-base leading-6 text-ink-secondary">
            The link you followed doesn&apos;t exist, or the page hasn&apos;t
            been published yet. Pick a fresh idea below instead.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-button border-[1.5px] border-teal bg-surface px-5 text-sm font-bold text-teal shadow-subtle [@media(hover:hover)]:hover:bg-mint [@media(hover:hover)]:hover:text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
            <Link
              href="/random-things-to-draw"
              className="inline-flex min-h-11 items-center gap-2 rounded-button bg-teal px-5 text-sm font-bold text-on-teal shadow-[var(--shadow-button-primary)] [@media(hover:hover)]:hover:bg-teal-hover"
            >
              <Dices className="size-4" aria-hidden="true" />
              <span>Roll a Drawing</span>
            </Link>
          </div>

          {suggestions.length > 0 && (
            <nav
              aria-label="Available drawing collections"
              className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-border pt-4 text-sm font-bold text-teal"
            >
              {suggestions.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="underline-offset-4 [@media(hover:hover)]:hover:text-ink [@media(hover:hover)]:hover:underline"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </Container>
    </div>
  );
}
