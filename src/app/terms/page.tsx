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
export const metadata: Metadata = buildPageMetadata("terms", ACTIVE_MODE);

export default function TermsPage() {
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

  const showContactLink = isRouteIdLinkEnabled("contact", mode);
  const showPrivacyLink = isRouteIdLinkEnabled("privacy", mode);
  const showCookieLink = isRouteIdLinkEnabled("cookie-policy", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("terms")} />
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
              items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]}
            />

            <h1 className="font-display font-extrabold text-ink">
              Terms of Use
            </h1>

            <article className="flex flex-col gap-8 rounded-card-lg border border-border bg-surface p-6 text-base leading-7 text-ink-secondary shadow-subtle sm:p-8">
              <p>
                These terms explain how you may use ThingsToDrawToday.com,
                including its illustrations, guides, prompts and interactive
                tools. By using the site, you agree to these terms. If you
                don&rsquo;t agree, please stop using the site.
              </p>

              <section aria-labelledby="terms-practice" className="flex flex-col gap-3">
                <h2
                  id="terms-practice"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Drawing for practice
                </h2>
                <p>
                  You&rsquo;re welcome to use the references to practice in your
                  sketchbook, follow the steps on a tablet, try a drawing
                  challenge or develop an idea in your own style. You can browse
                  and use the drawing picker without creating an account.
                </p>
                <p>
                  An illustration is a starting point. You&rsquo;re free to
                  change the subject, expression, composition or technique. We
                  encourage you to experiment.
                </p>
              </section>

              <section aria-labelledby="terms-ownership" className="flex flex-col gap-3">
                <h2
                  id="terms-ownership"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Your sketches and our materials
                </h2>
                <p>
                  We don&rsquo;t claim ownership of an original drawing you
                  create simply because you used our site. You may share your
                  own practice sketches, including photos of your sketchbook. A
                  link to the reference is appreciated if it would help other
                  people find the exercise.
                </p>
                <p>
                  Sharing your sketch is different from redistributing the
                  reference file. For example, you can share a photo of the cat
                  you drew. These terms don&rsquo;t give you permission to
                  download the cat illustration from the site and sell it as a
                  sticker.
                </p>
                <p>
                  The site includes text, illustrations, diagrams, software and
                  other materials created or used with a variety of tools,
                  including AI-assisted tools. Rights in those materials remain
                  with the applicable rights holders to the extent those rights
                  exist. Any specific license shown alongside an item governs
                  that item.
                </p>
              </section>

              <section aria-labelledby="terms-classrooms" className="flex flex-col gap-3">
                <h2
                  id="terms-classrooms"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Teachers and classrooms
                </h2>
                <p>
                  You may show a reference during a lesson, share a link with
                  students and ask them to draw their own versions. Please ask
                  before reproducing site illustrations in a distributed
                  worksheet, course pack, teaching resource for sale or
                  downloadable collection unless a separate license or
                  applicable law already permits that use.
                </p>
              </section>

              <section aria-labelledby="terms-commercial" className="flex flex-col gap-3">
                <h2
                  id="terms-commercial"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Reuse and commercial projects
                </h2>
                <p>
                  Please obtain permission before republishing our reference
                  files, substantial parts of our guides or collections of site
                  content in another gallery, app, asset pack, book or
                  commercial product. Do not present those materials as your own
                  or bulk-copy the collection for redistribution.
                </p>
                <p>
                  If you plan to sell a close reproduction of a specific
                  illustration, contact us first about the intended use. We can
                  only authorize uses for which we hold the necessary rights.
                  These terms do not restrict uses independently permitted by
                  law.
                </p>
              </section>

              <section aria-labelledby="terms-prompts" className="flex flex-col gap-3">
                <h2
                  id="terms-prompts"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Creative prompts
                </h2>
                <p>
                  You may use a prompt to develop your own scene. Similar
                  prompts may appear for other people, so a result is not
                  exclusive to you. Before using a finished work commercially,
                  consider any third-party characters, logos or other protected
                  material you chose to include.
                </p>
              </section>

              <section aria-labelledby="terms-responsible" className="flex flex-col gap-3">
                <h2
                  id="terms-responsible"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Responsible use
                </h2>
                <p>
                  Use the site in a way that allows others to enjoy it. Do not
                  disrupt the tools, bypass access restrictions, impersonate
                  someone, send spam or use our contact channel to distribute
                  harmful or unlawful material. If you encounter a technical
                  problem, please tell us what happened through{" "}
                  {showContactLink ? (
                    <Link
                      href="/contact"
                      className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      Contact
                    </Link>
                  ) : (
                    <a
                      href="mailto:contact@thingstodrawtoday.com"
                      className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      contact@thingstodrawtoday.com
                    </a>
                  )}
                  .
                </p>
              </section>

              <section aria-labelledby="terms-saved" className="flex flex-col gap-3">
                <h2
                  id="terms-saved"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Saved ideas and availability
                </h2>
                <p>
                  The heart button stores a list of drawing identifiers in your
                  browser. Clearing site data, switching devices or using a
                  different browser can make that list unavailable. A reference
                  may also disappear if we withdraw it. Keep your own notes for
                  exercises you want to remember.
                </p>
                <p>
                  We may revise a lesson, replace an illustration, change a
                  feature or temporarily interrupt access to maintain the site.
                  Difficulty labels and timing suggestions are guides. We
                  can&rsquo;t guarantee a particular result, uninterrupted
                  availability or that every instructional step will suit every
                  artist.
                </p>
              </section>

              <section aria-labelledby="terms-feedback" className="flex flex-col gap-3">
                <h2
                  id="terms-feedback"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Feedback and requests
                </h2>
                <p>
                  Please send only material you have permission to share. We may
                  use suggestions to improve a guide or develop a new drawing
                  idea. Sending a request does not guarantee publication,
                  payment or exclusive use. We&rsquo;ll ask before publishing
                  your personal correspondence or submitted artwork as a
                  credited example.
                </p>
              </section>

              <section aria-labelledby="terms-privacy" className="flex flex-col gap-3">
                <h2
                  id="terms-privacy"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Privacy and outside services
                </h2>
                <p>
                  Our{" "}
                  {showPrivacyLink ? (
                    <Link
                      href="/privacy"
                      className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      Privacy Policy
                    </Link>
                  ) : (
                    "Privacy Policy"
                  )}{" "}
                  and{" "}
                  {showCookieLink ? (
                    <Link
                      href="/cookie-policy"
                      className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      Cookie Policy
                    </Link>
                  ) : (
                    "Cookie Policy"
                  )}{" "}
                  explain how information is handled. If you follow a link to
                  another service, its own terms and privacy practices apply
                  there.
                </p>
              </section>

              <section aria-labelledby="terms-changes" className="flex flex-col gap-3">
                <h2
                  id="terms-changes"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Your rights and changes to these terms
                </h2>
                <p>
                  Nothing in these terms excludes rights or remedies that
                  applicable law does not allow us to limit. If a provision
                  cannot be enforced, the remaining provisions continue to apply
                  to the extent permitted by law.
                </p>
                <p>
                  We&rsquo;ll post revisions here with an updated effective date
                  and provide additional notice when required. If you have a
                  concern about these terms or want permission for a project,
                  email{" "}
                  <a
                    href="mailto:contact@thingstodrawtoday.com"
                    className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    contact@thingstodrawtoday.com
                  </a>{" "}
                  with the page link and a description of your proposed use.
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
