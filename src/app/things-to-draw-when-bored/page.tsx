import type { Metadata } from "next";
import { ChevronDown, Eye, Sparkles } from "lucide-react";
import { BoredQuickPicker } from "@/components/home/bored-quick-picker";
import {
  CollectionLinksRow,
  type RelatedCollectionLink,
} from "@/components/home/collection-links-row";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getEnabledCategories } from "@/lib/categories";
import {
  getHomepageSeedDrawings,
  toPublicDrawingDetail,
} from "@/lib/drawings";

const PAGE_URL = "https://thingstodrawtoday.com/things-to-draw-when-bored";
const PAGE_TITLE =
  "Things to Draw When Bored – Quick and Creative Drawing Ideas";
const PAGE_DESCRIPTION =
  "Break creative block fast with action-oriented drawing prompts, quick desk sketches, and playful variations you can start on any open page.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: "Things to Draw Today",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/images/branding/og-image.png", width: 1200, height: 630 }],
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://thingstodrawtoday.com/" },
    { "@type": "ListItem", position: 2, name: "Things to Draw When Bored", item: PAGE_URL },
  ],
};

const QUICK_ACTIVITIES = [
  { group: "Quick Warm-Up", title: "Give a ghost three different expressions", detail: "Draw one floating arch three times: happy, sleepy, and surprised." },
  { group: "Quick Warm-Up", title: "Invent a pet using three simple shapes", detail: "Combine a triangle, circle, and oval, then add two dots for eyes." },
  { group: "Quick Warm-Up", title: "Draw a paper airplane looping past a star", detail: "Use one diagonal wedge and a single curving dashed trail." },
  { group: "Creative Twist", title: "Turn a teacup into a miniature house", detail: "Add an arched wooden door, two tiny windows, and puffing chimney steam." },
  { group: "Creative Twist", title: "Draw a planet with two unusual moons", detail: "Try a square moon, a crescent moon, or one shaped like a button." },
  { group: "Creative Twist", title: "Fill a margin with spotted mushrooms", detail: "Sketch three caps at tilted angles along the bottom corner of your page." },
  { group: "Longer Project", title: "Sketch a tiny desk corner", detail: "Group a pencil, mug, and folded scrap of paper from one shared baseline." },
  { group: "Longer Project", title: "Design a postcard from space", detail: "Frame a ringed planet and three sparkle stars inside a small rectangle border." },
  { group: "Longer Project", title: "Map a miniature mushroom village", detail: "Link three mushroom cottages together with stepping stones and grass tufts." },
] as const;

const AROUND_YOU = [
  "A mug or water bottle resting near your hand",
  "Your favorite pen, highlighter, or stubby pencil",
  "Keys, headphones, or a crumpled sticky note",
  "The view directly past the edge of your window",
] as const;

const BORED_FAQS = [
  {
    question: "How do I start sketching when I feel totally stuck?",
    answer:
      "Lower the stakes with one action prompt like giving a ghost three faces or drawing a pencil diagonally. Press Give Me Something to Draw above to skip deciding altogether.",
  },
  {
    question: "Are the pace presets verified drawing times?",
    answer:
      "No. While records remain in draft review, pace labels reflect suggested editorial estimates rather than verified timing.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Fun Things to Draw",
    description: "Two-object mashups and pass-the-sketchbook drawing games.",
    href: "/fun-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Cool Things to Draw",
    description: "Shading tricks, motion loops, and 3D-looking shapes.",
    href: "/cool-things-to-draw",
    tone: "lavender",
  },
  {
    title: "Random Things to Draw",
    description: "Full generator with subject, style, mood, and time filters.",
    href: "/random-things-to-draw",
    tone: "mint",
  },
];

export default function ThingsToDrawWhenBoredPage() {
  const categories = getEnabledCategories();
  const rawDrawings = getHomepageSeedDrawings();
  const drawingDetails = rawDrawings.map(toPublicDrawingDetail);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const defaultId =
    rawDrawings.find((d) => d.id === "short-yellow-pencil")?.id ??
    rawDrawings[0]?.id ??
    "";

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(BREADCRUMB_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-50 rounded-button bg-ink px-4 py-2.5 text-sm font-bold text-paper focus:not-sr-only"
      >
        Skip to main content
      </a>

      <AppShell
        drawings={drawingDetails}
        categories={categories}
        categoryNames={categoryNames}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          <section className="border-b border-border bg-mint/30 py-6 sm:py-10">
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Things to Draw When Bored" },
                ]}
              />
              <div className="flex flex-col gap-2">
                <Badge variant="yellow" size="sm" className="w-fit">
                  Draft Preview (9 activities)
                </Badge>
                <h1 className="font-display font-extrabold text-ink">
                  Things to Draw When Bored
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Skip the blank-page stall with instant prompts, quick pace
                  presets, and nine simple drawing activities.
                </p>
              </div>

              <BoredQuickPicker
                drawings={drawingDetails}
                defaultDrawingId={defaultId}
              />
            </Container>
          </section>

          <section className="py-[var(--section-space)]">
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                title="Nine Quick Drawing Activities"
                description="Grouped from low-pressure warm-ups to slightly longer sketchbook mini projects."
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {QUICK_ACTIVITIES.map((item) => (
                  <article
                    key={item.title}
                    className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <Badge
                      variant={
                        item.group === "Quick Warm-Up"
                          ? "mint"
                          : item.group === "Creative Twist"
                            ? "yellow"
                            : "lavender"
                      }
                      size="sm"
                      className="w-fit"
                    >
                      {item.group}
                    </Badge>
                    <h3 className="font-display text-lg leading-6 font-extrabold text-ink">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {item.detail}
                    </p>
                  </article>
                ))}
              </div>
            </Container>
          </section>

          <section className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]">
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                eyebrow={
                  <Badge
                    variant="neutral"
                    icon={<Eye className="size-3.5" aria-hidden="true" />}
                  >
                    No Reference Needed
                  </Badge>
                }
                title="Draw Something Around You"
                description="Look up from the screen and sketch one of these in two minutes:"
              />
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AROUND_YOU.map((idea) => (
                  <li
                    key={idea}
                    className="flex items-start gap-2.5 rounded-card border border-border bg-surface p-4 text-sm font-semibold text-ink shadow-subtle"
                  >
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
                    <span>{idea}</span>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          <section className="border-t border-border py-[var(--section-space)]">
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading level={2} title="Boredom Sketching FAQs" />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {BORED_FAQS.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <ChevronDown className="size-5 shrink-0 text-teal transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary">{item.answer}</p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

          <section className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]">
            <Container className="flex flex-col gap-5">
              <SectionHeading level={2} title="Related Collections" />
              <CollectionLinksRow links={RELATED_LINKS} />
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
