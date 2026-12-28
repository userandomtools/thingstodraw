import Link from "next/link";
import { Container } from "@/components/ui/container";
import { resolveContentMode } from "@/lib/content-mode";
import { isHrefEnabled } from "@/lib/route-registry";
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
      { label: "Pencil Drawing Ideas", href: "/pencil-drawing-ideas" },
      { label: "Hard Things to Draw", href: "/hard-things-to-draw" },
    ],
  },
  {
    heading: "Subjects",
    links: [
      { label: "Animals to Draw", href: "/animals-to-draw" },
      { label: "Objects to Draw", href: "/objects-to-draw" },
      { label: "Nature Drawing Ideas", href: "/nature-drawing-ideas" },
      { label: "Space Drawing Ideas", href: "/space-drawing-ideas" },
      { label: "Food Drawing Ideas", href: "/food-drawing-ideas" },
      { label: "Fantasy Drawing Ideas", href: "/fantasy-drawing-ideas" },
    ],
  },
  {
    heading: "Drawing Tools",
    links: [
      { label: "Random Drawing Generator", href: "/random-things-to-draw" },
      { label: "Drawing Prompt Generator", href: "/drawing-prompt-generator" },
      { label: "What to Draw Wheel", href: "/what-to-draw-wheel" },
      { label: "Things to Draw When Bored", href: "/things-to-draw-when-bored" },
      { label: "Five-Minute Challenge", href: "/#challenge" },
    ],
  },
  {
    heading: "Guides & Help",
    links: [
      { label: "How to Draw Cute Things", href: "/how-to-draw-cute-things" },
      { label: "Drawing With Basic Shapes", href: "/guides/drawing-with-shapes" },
      { label: "What to Draw in a Sketchbook", href: "/guides/what-to-draw-in-a-sketchbook" },
      { label: "Birthday Card Drawing Ideas", href: "/guides/birthday-card-drawing-ideas" },
      { label: "Valentine's Day Drawing Ideas", href: "/guides/valentines-day-drawing-ideas" },
      { label: "Mother's Day Drawing Ideas", href: "/guides/mothers-day-drawing-ideas" },
      { label: "Whiteboard Drawing Ideas", href: "/guides/whiteboard-drawing-ideas" },
      { label: "How to Draw a Moon", href: "/guides/how-to-draw-a-moon" },
      { label: "How to Draw a Star", href: "/guides/how-to-draw-a-star" },
      { label: "See How It Starts", href: "/#how-it-starts" },
      { label: "FAQs", href: "/#faq" },
    ],
  },
];

const INFO_LINKS = [
  { label: "About", href: "/about" },
  { label: "Editorial Approach", href: "/editorial-approach" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Cookie Policy", href: "/cookie-policy" },
  { label: "Terms", href: "/terms" },
] as const;

/**
 * Restrained global footer deriving enabled links from the shared route
 * registry and active content mode (hiding unfinished routes in public mode).
 */
export function SiteFooter() {
  const mode = resolveContentMode();

  const visibleGroups = FOOTER_GROUPS.map((group) => ({
    heading: group.heading,
    links: group.links.filter((link) => isHrefEnabled(link.href, mode)),
  })).filter((group) => group.links.length > 0);

  const visibleInfoLinks = INFO_LINKS.filter((link) =>
    isHrefEnabled(link.href, mode),
  );

  return (
    <footer className="mt-auto border-t border-border bg-paper-muted/75 py-10 sm:py-12">
      <Container className="flex flex-col gap-8">
        <div
          className={
            visibleGroups.length >= 4
              ? "grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.25fr)_repeat(4,minmax(0,1fr))]"
              : "grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]"
          }
        >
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

          {visibleGroups.map((group) => (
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
          {visibleInfoLinks.length > 0 && (
            <nav
              aria-label="About and policies"
              className="flex flex-wrap gap-x-4 gap-y-1.5"
            >
              {visibleInfoLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="[@media(hover:hover)]:hover:text-teal"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </Container>
    </footer>
  );
}
