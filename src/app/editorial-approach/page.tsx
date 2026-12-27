import type { Metadata } from "next";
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
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata(
  "editorial-approach",
  ACTIVE_MODE,
);

export default function EditorialApproachPage() {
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

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("editorial-approach")} />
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
              items={[
                { label: "Home", href: "/" },
                { label: "Editorial Approach" },
              ]}
            />

            <h1 className="font-display font-extrabold text-ink">
              Our editorial approach
            </h1>

            <article className="flex flex-col gap-8 rounded-card-lg border border-border bg-surface p-6 text-base leading-7 text-ink-secondary shadow-subtle sm:p-8">
              <div className="flex flex-col gap-4">
                <p>
                  A useful drawing reference should answer two questions. What
                  am I looking at? Where do I put the first line?
                </p>
                <p>
                  This page describes the standards we use when preparing
                  illustrations, drawing prompts, short exercises and longer
                  guides for Things to Draw Today.
                </p>
              </div>

              <section aria-labelledby="ed-choosing" className="flex flex-col gap-3">
                <h2
                  id="ed-choosing"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Choosing what to draw
                </h2>
                <p>
                  We look for subjects that teach different ways of seeing. A
                  sleeping cat helps you notice overlapping ovals. A folded
                  paper plane shows how a few angled lines can suggest depth. A
                  cup gives you a chance to practice ellipses.
                </p>
                <p>
                  When we consider a new idea, we ask what it adds to the
                  collection. A different viewpoint, a new shape or a specific
                  drawing problem can justify another reference. A change of
                  color alone rarely does.
                </p>
              </section>

              <section aria-labelledby="ed-artwork" className="flex flex-col gap-3">
                <h2
                  id="ed-artwork"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Making the artwork
                </h2>
                <p>
                  Our references are digital illustrations. We use AI-assisted
                  tools as part of the image-making process. Some instructional
                  diagrams are built from carefully positioned lines and shapes
                  so the same outline can carry through several steps.
                </p>
                <p>
                  We aim for readable silhouettes, dark contours, restrained
                  texture and enough space around the subject to see the whole
                  drawing. We look for clipped edges, confusing overlaps, extra
                  limbs, misplaced features and details that disappear at
                  thumbnail size.
                </p>
                <p>
                  A stylized drawing can simplify anatomy, scale or perspective.
                  If the simplification makes an instruction difficult to
                  follow, the artwork or the instruction needs another pass.
                </p>
              </section>

              <section aria-labelledby="ed-first-step" className="flex flex-col gap-3">
                <h2
                  id="ed-first-step"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Writing a useful first step
                </h2>
                <p>
                  We try to give you a shape, a position and an action. For
                  example, &ldquo;Sketch a small circle overlapping the left end
                  of the body oval&rdquo; tells you more than &ldquo;Add the
                  head.&rdquo;
                </p>
                <p>
                  For a sequence, we check that the same features stay in the
                  same place between stages. We explain which construction lines
                  to keep light and which ones disappear. The variation at the
                  end should give you a different decision to make, such as
                  changing a pose or moving the light source.
                </p>
              </section>

              <section aria-labelledby="ed-difficulty" className="flex flex-col gap-3">
                <h2
                  id="ed-difficulty"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Difficulty and time
                </h2>
                <ul className="flex list-disc flex-col gap-2 pl-5">
                  <li>
                    <strong className="font-bold text-ink">Easy</strong> usually
                    means a few familiar shapes and little overlap.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">Medium</strong> may
                    require several layers, a change of angle or more precise
                    placement.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">Hard</strong> may
                    involve perspective, anatomy, reflections or detailed
                    shading.
                  </li>
                </ul>
                <p>
                  Difficulty describes the task. It says nothing about your
                  ability as an artist. Where we show an estimated duration,
                  treat it as a planning aid. A timed challenge sets a practice
                  window. It&rsquo;s fine to leave a drawing unfinished when
                  that window ends.
                </p>
              </section>

              <section aria-labelledby="ed-review" className="flex flex-col gap-3">
                <h2
                  id="ed-review"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  What review means
                </h2>
                <p>
                  Our catalog tracks illustration quality, instruction accuracy,
                  difficulty and timing separately. An image can look finished
                  while the accompanying lesson still needs work. Our
                  publication standard is to check the relevant parts together
                  before releasing the reference.
                </p>
                <p>
                  We reserve claims such as &ldquo;tested by beginners&rdquo;
                  for exercises where we have a record of that testing. Review
                  flags alone do not establish who tried an exercise or how long
                  it took.
                </p>
              </section>

              <section aria-labelledby="ed-suggestions" className="flex flex-col gap-3">
                <h2
                  id="ed-suggestions"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  How suggestions are selected
                </h2>
                <p>
                  The random drawing tool selects from the available illustrated
                  catalog using your choices. A creative scene prompt can
                  suggest a combination that goes beyond the accompanying
                  picture. In that case, use the picture as a reference for the
                  subject and invent the rest of the scene yourself.
                </p>
                <p>
                  A featured drawing is an editorial choice. It should not be
                  read as a popularity ranking.
                </p>
              </section>

              <section aria-labelledby="ed-sources" className="flex flex-col gap-3">
                <h2
                  id="ed-sources"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Sources, credits and commercial relationships
                </h2>
                <p>
                  We aim to use artwork we create or have permission to use.
                  Where a reference depends on another creator&rsquo;s work, we
                  check the applicable permissions and provide credit where
                  required. If a recommendation is sponsored or earns us a
                  commission, our policy is to identify that relationship near
                  the recommendation.
                </p>
              </section>

              <section aria-labelledby="ed-corrections" className="flex flex-col gap-3">
                <h2
                  id="ed-corrections"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Corrections and rights concerns
                </h2>
                <p>
                  Email{" "}
                  <a
                    href="mailto:contact@thingstodrawtoday.com"
                    className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    contact@thingstodrawtoday.com
                  </a>{" "}
                  with the page link, drawing title and what you noticed. For an
                  instruction problem, tell us which step caused trouble. For a
                  rights concern, include a link to the original work and
                  explain your connection to it.
                </p>
                <p>
                  We compare the report with the reference and its instructions.
                  If an error would prevent someone from following the lesson,
                  we may take the affected item out of circulation while we
                  correct it. We aim to explain substantial changes on the
                  affected guide. A correction to a shared drawing record can
                  also update its gallery and generator appearances.
                </p>
                <p>
                  You don&rsquo;t need to send a photo of your own drawing to
                  report an issue.
                </p>
              </section>
            </article>
          </Container>
        </main>
      </AppShell>
      <SiteFooter />
    </div>
  );
}
