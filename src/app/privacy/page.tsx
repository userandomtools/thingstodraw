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
export const metadata: Metadata = buildPageMetadata("privacy", ACTIVE_MODE);

export default function PrivacyPage() {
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

  const showCookieLink = isRouteIdLinkEnabled("cookie-policy", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("privacy")} />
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
              items={[{ label: "Home", href: "/" }, { label: "Privacy" }]}
            />

            <h1 className="font-display font-extrabold text-ink">
              Privacy Policy
            </h1>

            <article className="flex flex-col gap-8 rounded-card-lg border border-border bg-surface p-6 text-base leading-7 text-ink-secondary shadow-subtle sm:p-8">
              <div className="flex flex-col gap-4">
                <p>
                  You can browse ThingsToDrawToday.com, choose a drawing and try
                  a prompt without creating an account. Your sketches stay
                  wherever you make them. Following a drawing exercise does not
                  upload your sketchbook.
                </p>
                <p>
                  This policy explains what information is involved when you use
                  the site, what stays in your browser and what may reach us or
                  the services that help us run it.
                </p>
              </div>

              <section aria-labelledby="priv-visiting" className="flex flex-col gap-3">
                <h2
                  id="priv-visiting"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Visiting a page or opening a drawing
                </h2>
                <p>
                  To display a page, image or drawing instruction, your browser
                  sends a request to the site&rsquo;s hosting infrastructure.
                  The request can include your IP address, the requested
                  address, the time, browser and device information, and
                  sometimes the page you came from. The hosting service may
                  record request details and error information.
                </p>
                <p>
                  We use this information to deliver the content you requested,
                  keep the site available, investigate errors and prevent
                  misuse. For example, if a drawing won&rsquo;t load, a request
                  record can help identify the missing file.
                </p>
              </section>

              <section aria-labelledby="priv-favorites" className="flex flex-col gap-3">
                <h2
                  id="priv-favorites"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Saving a favorite
                </h2>
                <p>
                  When you use the heart button, the site saves a list of
                  drawing identifiers in your browser&rsquo;s local storage. The
                  list is associated with this site in this browser. We do not
                  provide a cloud account that synchronizes favorites across
                  devices.
                </p>
                <p>
                  When you open Saved Drawings, your browser may request several
                  drawing IDs together to retrieve missing previews. Those IDs
                  can appear in the request address and related server logs. The
                  distinctions matter if you use a shared computer or a school
                  device.
                </p>
                <p>
                  To remove a favorite, tap its heart again. To empty the list,
                  open Saved Drawings and choose{" "}
                  <strong className="font-bold text-ink">Clear saved</strong>.
                  To remove the storage entry itself, clear site data for
                  ThingsToDrawToday.com in your browser. Clearing local data
                  does not remove earlier server logs or emails.
                </p>
              </section>

              <section aria-labelledby="priv-search" className="flex flex-col gap-3">
                <h2
                  id="priv-search"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Searching and generating ideas
                </h2>
                <p>
                  The drawing search matches what you type against catalog
                  information in your browser. Choosing a result can request the
                  drawing&rsquo;s details. The random picker uses your current
                  filters and available drawings. We don&rsquo;t require you to
                  submit a profile to generate an idea.
                </p>
                <p>
                  Where Copy Prompt is available, choosing it asks your browser
                  to put the selected text on your clipboard. Clipboard history
                  and synchronization depend on your browser and device
                  settings.
                </p>
              </section>

              <section aria-labelledby="priv-contact" className="flex flex-col gap-3">
                <h2
                  id="priv-contact"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Contacting us
                </h2>
                <p>
                  If you send us an email, we receive your email address, the
                  name your email service displays, your message and any files
                  you include.
                </p>
                <p>
                  We use this information to reply, investigate a problem,
                  review a correction or permission request, and keep track of
                  the outcome. Our email and message delivery providers process
                  the correspondence needed to do that. Please avoid sending
                  sensitive information, passwords, personal details about
                  students or photographs of children.
                </p>
              </section>

              <section aria-labelledby="priv-analytics" className="flex flex-col gap-3">
                <h2
                  id="priv-analytics"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Analytics and advertising
                </h2>
                <p>
                  Our optional application analytics are off by default. If
                  enabled with your permission, they can record actions such as
                  selecting a category, requesting a new idea, opening a
                  reference or saving a drawing. Event details can include a
                  drawing ID, result count or search length. The
                  application&rsquo;s search event is designed to omit the words
                  you typed.
                </p>
                <p>
                  We don&rsquo;t need advertising cookies to show you a drawing.
                  See the{" "}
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
                  for the storage used by site features and how to control it.
                </p>
              </section>

              <section aria-labelledby="priv-why" className="flex flex-col gap-3">
                <h2
                  id="priv-why"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Why information is processed
                </h2>
                <p>
                  We process technical requests to provide the pages and tools
                  you choose. We use operational information to maintain
                  reliability and investigate abuse. We use correspondence to
                  respond to you and resolve requests. If we ask for consent to
                  an optional use, you may decline and continue browsing. You
                  may withdraw consent for future optional processing.
                </p>
              </section>

              <section aria-labelledby="priv-recipients" className="flex flex-col gap-3">
                <h2
                  id="priv-recipients"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Who may receive information
                </h2>
                <p>
                  Hosting and content delivery providers handle website
                  requests. Email and delivery providers handle messages. People
                  responsible for maintaining the site may need access to
                  investigate a fault or reply to you. If optional analytics are
                  introduced, we&rsquo;ll identify the service and explain its
                  role before activating it.
                </p>
                <p>
                  We may disclose information when required by a valid legal
                  obligation or when reasonably necessary to protect people,
                  respond to misuse or establish or defend a legal claim.
                  External websites you choose to visit have their own privacy
                  practices.
                </p>
              </section>

              <section aria-labelledby="priv-retention" className="flex flex-col gap-3">
                <h2
                  id="priv-retention"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  How long information remains
                </h2>
                <ul className="flex list-disc flex-col gap-2.5 pl-5">
                  <li>
                    <strong className="font-bold text-ink">Favorites</strong>{" "}
                    have no app-set expiration. They remain until you remove
                    them, the browser clears them or the site removes
                    unavailable IDs from the active list.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Temporary page state
                    </strong>{" "}
                    such as recent rolls and cached drawing details is normally
                    reset when you reload or close the page. Browser caching can
                    retain downloaded files separately.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Technical records
                    </strong>{" "}
                    follow the retention settings of the services that handle
                    requests. We may need relevant records for longer while
                    investigating a specific incident.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">Messages</strong> are
                    kept as needed to handle the request, its follow-up and any
                    related dispute or recordkeeping obligation. For example, a
                    permission decision may remain relevant for as long as the
                    authorized use continues.
                  </li>
                </ul>
              </section>

              <section aria-labelledby="priv-choices" className="flex flex-col gap-3">
                <h2
                  id="priv-choices"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Your privacy choices
                </h2>
                <p>
                  Depending on the law that applies to you, you may have rights
                  to request access, correction, deletion, restriction or a
                  portable copy of information, or to object to certain
                  processing. You may also have the right to complain to a
                  privacy regulator.
                </p>
                <p>
                  Email{" "}
                  <a
                    href="mailto:contact@thingstodrawtoday.com"
                    className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    contact@thingstodrawtoday.com
                  </a>{" "}
                  with the subject &ldquo;Privacy request.&rdquo; Describe what
                  you want us to check and, if relevant, the address you
                  previously used to contact us. We may ask for enough
                  information to confirm the request concerns you. Please
                  don&rsquo;t send identity documents in your first message.
                </p>
                <p>
                  For favorites stored only in a browser, the controls on that
                  device are the most direct way to remove them.
                </p>
              </section>

              <section aria-labelledby="priv-younger" className="flex flex-col gap-3">
                <h2
                  id="priv-younger"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Younger visitors and classroom use
                </h2>
                <p>
                  The drawing activities can be used without submitting a name
                  or email address. We encourage younger visitors to ask a
                  parent, guardian or teacher to contact us on their behalf.
                  Teachers can send a drawing title or lesson link without
                  identifying individual students.
                </p>
                <p>
                  If you believe a child has sent us personal information,
                  contact us so we can investigate and take appropriate steps.
                  Please avoid repeating the child&rsquo;s details in your
                  initial report.
                </p>
              </section>

              <section aria-labelledby="priv-changes" className="flex flex-col gap-3">
                <h2
                  id="priv-changes"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Changes to this policy
                </h2>
                <p>
                  We&rsquo;ll update this page when the way the site handles
                  information changes. If we introduce features such as
                  profiles, public artwork uploads or community feedback,
                  we&rsquo;ll explain how those features handle personal
                  information before they become available.
                </p>
                <p>
                  Questions are welcome at{" "}
                  <a
                    href="mailto:contact@thingstodrawtoday.com"
                    className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    contact@thingstodrawtoday.com
                  </a>
                  .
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
