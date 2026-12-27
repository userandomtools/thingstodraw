import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui/container";
import { getEnabledCategories } from "@/lib/categories";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
} from "@/lib/drawings";
import { isRouteIdLinkEnabled } from "@/lib/route-registry";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("about", ACTIVE_MODE);

export default function AboutPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(
    getVisibleDrawings(mode),
    visibleCollectionIds,
  );
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const showEditorialLink = isRouteIdLinkEnabled("editorial-approach", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("about")} />
      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-50 rounded-button bg-ink px-4 py-2.5 text-sm font-bold text-paper shadow-card focus:not-sr-only focus:outline-2 focus:outline-offset-2 focus:outline-yellow"
      >
        Skip to main content
      </a>
      <AppShell
        catalogIndex={catalogIndex}
        categories={categories}
        categoryNames={categoryNames}
        contentMode={mode}
      >
        <main id="main-content" className="flex-1 py-8 sm:py-12">
          <Container size="narrow" className="flex flex-col gap-6">
            <PageBreadcrumbs
              items={[{ label: "Home", href: "/" }, { label: "About" }]}
            />

            <h1 className="font-display font-extrabold text-ink">
              About Things to Draw Today
            </h1>

            <article className="flex flex-col gap-8 rounded-card-lg border border-border bg-surface p-6 text-base leading-7 text-ink-secondary shadow-subtle sm:p-8">
              <div className="flex flex-col gap-4">
                <p>
                  Some days you have a pencil, a few free minutes and absolutely
                  no idea what to draw. That&rsquo;s the moment we built Things
                  to Draw Today for.
                </p>
                <p>
                  Start with the sleeping cat. Its back is one long curve. Its
                  head fits into a smaller circle. By the time you&rsquo;ve
                  sketched those two shapes, the page is no longer blank.
                </p>
                <p>
                  That&rsquo;s the idea behind every reference here. You can see
                  what you&rsquo;re aiming for, find a place to start and decide
                  where to take it next.
                </p>
              </div>

              <section aria-labelledby="about-find-idea" className="flex flex-col gap-3">
                <h2
                  id="about-find-idea"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Find an idea your way
                </h2>
                <ul className="flex list-disc flex-col gap-2.5 pl-5">
                  <li>
                    <strong className="font-bold text-ink">
                      Browse by picture.
                    </strong>{" "}
                    Explore animals, food, nature, everyday objects, space and
                    fantasy. Pick the drawing that makes you want to reach for a
                    pencil.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Narrow the choices.
                    </strong>{" "}
                    Use the difficulty and style filters to find something that
                    fits today&rsquo;s practice. A simple outline can be a
                    warm-up. A more detailed subject can last a whole afternoon.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Search for a subject.
                    </strong>{" "}
                    Try &ldquo;cat,&rdquo; &ldquo;mushroom&rdquo; or
                    &ldquo;planet.&rdquo; Open a reference to see the first
                    shapes and a few ways to change it.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Let us pick.
                    </strong>{" "}
                    <Link
                      href="/random-things-to-draw"
                      className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      Roll a drawing
                    </Link>{" "}
                    for a surprise. If you liked the last idea better, use
                    Previous to go back.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Keep a favorite.
                    </strong>{" "}
                    Tap the heart to save a drawing in this browser. You can
                    come back to it without creating an account.
                  </li>
                </ul>
              </section>

              <section aria-labelledby="about-cup-exercise" className="flex flex-col gap-3">
                <h2
                  id="about-cup-exercise"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  A small exercise for your next sketch
                </h2>
                <p>
                  Draw a cup twice. First, look at it from above and sketch the
                  round rim. Then lower your eyes until the rim looks like a
                  narrow oval. Add the handle last.
                </p>
                <p>
                  Two sketches of the same cup can teach you more about
                  viewpoint than a whole page of unrelated objects. That&rsquo;s
                  why our references include small variations you can try after
                  the first drawing.
                </p>
              </section>

              <section aria-labelledby="about-who-for" className="flex flex-col gap-3">
                <h2
                  id="about-who-for"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Who we made this for
                </h2>
                <p>
                  If you&rsquo;re learning, start with the shapes. If
                  you&rsquo;re a student fitting a sketch into a short break,
                  try a single outline. If you teach, give everyone the same
                  picture and invite each person to change one detail. And if
                  you&rsquo;ve been drawing for years, use the reference as a
                  starting point for something stranger.
                </p>
              </section>

              <section aria-labelledby="about-illustrations" className="flex flex-col gap-3">
                <h2
                  id="about-illustrations"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  How the illustrations are made
                </h2>
                <p>
                  We use digital tools, including AI-assisted illustration, to
                  create clear references with expressive outlines and room to
                  see how the shapes fit together. Our{" "}
                  {showEditorialLink ? (
                    <Link
                      href="/editorial-approach"
                      className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      editorial approach
                    </Link>
                  ) : (
                    "editorial approach"
                  )}{" "}
                  explains what we look for in a useful drawing and how you can
                  flag a mistake.
                </p>
              </section>

              <section aria-labelledby="about-future" className="flex flex-col gap-3">
                <h2
                  id="about-future"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Where we&rsquo;d like to go
                </h2>
                <p>
                  We&rsquo;d love to make room for the parts of drawing that
                  rarely make it into a finished portfolio. Think of the first
                  crooked ellipse, three attempts at a wing, or a page full of
                  hands that finally starts to make sense.
                </p>
                <p>
                  In time, we&rsquo;d like to explore shared challenges and a
                  place to exchange helpful feedback on work in progress. Those
                  are ideas for the future. Today, the sketchbook stays with
                  you.
                </p>
              </section>

              <p className="border-t border-border pt-5 font-medium text-ink">
                <Link
                  href="/#explore"
                  className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                >
                  Browse drawing ideas
                </Link>{" "}
                or{" "}
                <Link
                  href="/random-things-to-draw"
                  className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                >
                  roll your next subject
                </Link>
                .
              </p>
            </article>
          </Container>
        </main>
      </AppShell>
      <SiteFooter />
    </div>
  );
}
