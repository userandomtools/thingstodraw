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
export const metadata: Metadata = buildPageMetadata(
  "cookie-policy",
  ACTIVE_MODE,
);

const STORAGE_INVENTORY = [
  {
    feature: "Saved Drawings",
    detail: (
      <>
        A list of drawing IDs in local storage under{" "}
        <code className="rounded bg-paper-muted px-1.5 py-0.5 font-mono text-xs text-ink">
          ttd:saved-drawings:v1
        </code>
      </>
    ),
    duration:
      "No app-set expiry. You or your browser can clear it. Unavailable IDs may be removed when the catalog loads.",
  },
  {
    feature: "Recent rolls and filters",
    detail: "Drawing choices and settings in the running page’s memory",
    duration: "Generally until the page is reloaded or closed",
  },
  {
    feature: "Drawing detail cache",
    detail:
      "Recently requested drawing details held in memory to avoid unnecessary downloads",
    duration: "Generally until the page is reloaded or closed",
  },
  {
    feature: "Normal browser cache",
    detail: "Copies of images, fonts and other website files",
    duration:
      "Depends on response headers, available space and browser settings",
  },
] as const;

export default function CookiePolicyPage() {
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

  const showPrivacyLink = isRouteIdLinkEnabled("privacy", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("cookie-policy")} />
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
                { label: "Cookie Policy" },
              ]}
            />

            <h1 className="font-display font-extrabold text-ink">
              Cookie Policy
            </h1>

            <article className="flex flex-col gap-8 rounded-card-lg border border-border bg-surface p-6 text-base leading-7 text-ink-secondary shadow-subtle sm:p-8">
              <div className="flex flex-col gap-4">
                <p>
                  The heart beside a drawing lets this browser remember a
                  favorite. That feature uses{" "}
                  <strong className="font-bold text-ink">local storage</strong>.
                  You can browse and roll drawing ideas without saving anything.
                </p>
                <p>
                  This page covers cookies, local storage and other ways a
                  browser may keep information while you use
                  ThingsToDrawToday.com. Our{" "}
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
                  explains what happens to website requests and messages.
                </p>
              </div>

              <section aria-labelledby="cookie-diff" className="flex flex-col gap-3">
                <h2
                  id="cookie-diff"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Cookies and local storage work differently
                </h2>
                <p>
                  A cookie is a small value a website can ask your browser to
                  remember. Depending on its settings, the browser may
                  automatically send it with later requests to the relevant
                  site.
                </p>
                <p>
                  Local storage is a separate area that a website can read and
                  write in your browser. Its contents aren&rsquo;t automatically
                  attached to each request. The site can still use a stored
                  value to request information. For example, opening your saved
                  list may send drawing IDs to the site to load their pictures.
                </p>
              </section>

              <section aria-labelledby="cookie-inventory" className="flex flex-col gap-3">
                <h2
                  id="cookie-inventory"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  What the drawing tools use
                </h2>

                <div className="overflow-x-auto rounded-card border border-border">
                  <table className="w-full min-w-[32rem] border-collapse text-left text-sm leading-6">
                    <caption className="sr-only">
                      Browser storage, memory, and cache items used by Things to
                      Draw Today drawing tools
                    </caption>
                    <thead className="bg-paper-muted/75 text-ink">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-display font-extrabold">
                          Feature
                        </th>
                        <th scope="col" className="px-4 py-3 font-display font-extrabold">
                          Information and location
                        </th>
                        <th scope="col" className="px-4 py-3 font-display font-extrabold">
                          How long it lasts
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-surface">
                      {STORAGE_INVENTORY.map((row) => (
                        <tr key={row.feature}>
                          <th
                            scope="row"
                            className="px-4 py-3 align-top font-bold text-ink"
                          >
                            {row.feature}
                          </th>
                          <td className="px-4 py-3 align-top text-ink-secondary">
                            {row.detail}
                          </td>
                          <td className="px-4 py-3 align-top text-ink-secondary">
                            {row.duration}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p>
                  The favorites entry contains drawing identifiers. It does not
                  contain the art you draw, your email correspondence or a
                  password. Other people using the same browser profile on the
                  same site may be able to see the list.
                </p>
              </section>

              <section aria-labelledby="cookie-hosting" className="flex flex-col gap-3">
                <h2
                  id="cookie-hosting"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Hosting and optional services
                </h2>
                <p>
                  The drawing tools don&rsquo;t need a sign-in cookie. The
                  hosting service may use technical cookies for particular
                  delivery or security functions. The behavior of a protected
                  preview may differ from the public site.
                </p>
                <p>
                  Optional application analytics are off by default. If we add
                  optional analytics or advertising storage, we&rsquo;ll explain
                  its purpose, provider, duration and available controls before
                  activating it. Where permission is required, those choices
                  will be available before the optional technology runs.
                </p>
              </section>

              <section aria-labelledby="cookie-manage" className="flex flex-col gap-3">
                <h2
                  id="cookie-manage"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Manage your favorites
                </h2>
                <ol className="flex list-decimal flex-col gap-2 pl-5">
                  <li>
                    To remove one drawing, open Saved Drawings and select the
                    filled heart beside that drawing.
                  </li>
                  <li>
                    To empty the list, choose{" "}
                    <strong className="font-bold text-ink">Clear saved</strong>.
                    The browser can retain an empty list under the same storage
                    key.
                  </li>
                  <li>
                    To remove the entry entirely, open your browser&rsquo;s
                    privacy or site settings, locate ThingsToDrawToday.com and
                    delete its stored site data.
                  </li>
                  <li>
                    If you used the site on several devices or in several
                    browser profiles, repeat the process in each one.
                  </li>
                </ol>
                <p>
                  Clearing only cached images may leave favorites in place.
                  Clearing all site data can also remove other preferences you
                  set for this site. The website cannot restore a deleted local
                  list from an account.
                </p>
              </section>

              <section aria-labelledby="cookie-shared" className="flex flex-col gap-3">
                <h2
                  id="cookie-shared"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Using a shared device or private window
                </h2>
                <p>
                  On a school or shared computer, clear your saved list when you
                  finish if you prefer the next person not to see it. A private
                  browsing window generally clears site storage when the private
                  session ends. Your browser or device administrator may also
                  limit storage.
                </p>
                <p>
                  If your browser blocks storage, the drawing galleries and
                  random picker remain available. Your favorites may disappear
                  when you reload or leave the page.
                </p>
              </section>

              <section aria-labelledby="cookie-questions" className="flex flex-col gap-3">
                <h2
                  id="cookie-questions"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Changes and questions
                </h2>
                <p>
                  We&rsquo;ll revise this page when we change the storage used
                  by the site. If you notice an unfamiliar cookie, email{" "}
                  <a
                    href="mailto:contact@thingstodrawtoday.com"
                    className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    contact@thingstodrawtoday.com
                  </a>{" "}
                  with its name, the page and your browser. Please leave out the
                  cookie&rsquo;s value and any other private information.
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
