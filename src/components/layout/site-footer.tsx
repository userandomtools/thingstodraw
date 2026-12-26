import Link from "next/link";
import { Container } from "@/components/ui/container";
import { BrandMark } from "./brand-mark";

interface FooterLinkGroup {
  heading: string;
  links: { label: string; href: string }[];
}

const FOOTER_GROUPS: readonly FooterLinkGroup[] = [
  {
    heading: "Explore Ideas",
    links: [
      { label: "Easy Things to Draw", href: "/easy-things-to-draw" },
      { label: "Cute Things to Draw", href: "/cute-things-to-draw" },
      { label: "Cool Things to Draw", href: "/cool-things-to-draw" },
      { label: "Fun Things to Draw", href: "/fun-things-to-draw" },
    ],
  },
  {
    heading: "Drawing Tools",
    links: [
      { label: "Random Drawing Generator", href: "/random-things-to-draw" },
      { label: "Things to Draw When Bored", href: "/things-to-draw-when-bored" },
      { label: "Five-Minute Challenge", href: "/#challenge" },
    ],
  },
  {
    heading: "Guides & Help",
    links: [
      { label: "How to Draw Cute Things", href: "/how-to-draw-cute-things" },
      { label: "See How It Starts", href: "/#how-it-starts" },
      { label: "FAQs", href: "/#faq" },
    ],
  },
];

/**
 * Restrained global footer linking only to live, available destinations.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-paper-muted/75 py-10 sm:py-12">
      <Container className="flex flex-col gap-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2 rounded-button-sm text-ink"
            >
              <BrandMark />
              <span className="font-display text-base font-extrabold tracking-[-0.015em]">
                Things to Draw Today
              </span>
            </Link>
            <p className="max-w-[34ch] text-sm leading-5 text-ink-secondary">
              Original sketchbook ideas, simple shape guides, and quick prompts
              to help you fill your next blank page.
            </p>
          </div>

          {FOOTER_GROUPS.map((group) => (
            <nav key={group.heading} aria-label={group.heading}>
              <h2 className="mb-2.5 font-display text-sm font-extrabold text-ink">
                {group.heading}
              </h2>
              <ul className="flex flex-col gap-1.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-8 items-center text-sm font-semibold text-ink-secondary transition-colors [@media(hover:hover)]:hover:text-teal"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-4 text-xs font-semibold text-ink-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ThingsToDrawToday.com</p>
          <nav aria-label="About and policies" className="flex flex-wrap gap-x-4 gap-y-1.5">
            <Link href="/about" className="[@media(hover:hover)]:hover:text-teal">
              About
            </Link>
            <Link href="/editorial-approach" className="[@media(hover:hover)]:hover:text-teal">
              Editorial Approach
            </Link>
            <Link href="/contact" className="[@media(hover:hover)]:hover:text-teal">
              Contact
            </Link>
            <Link href="/privacy" className="[@media(hover:hover)]:hover:text-teal">
              Privacy
            </Link>
            <Link href="/terms" className="[@media(hover:hover)]:hover:text-teal">
              Terms
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
