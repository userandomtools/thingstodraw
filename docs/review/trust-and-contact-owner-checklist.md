# Trust & Contact Pages — Private Owner Checklist

Internal pre-launch checklist only. Do **not** expose placeholders from this checklist in public copy.

All five trust routes (`/about`, `/editorial-approach`, `/contact`, `/privacy`, `/terms`) remain `releaseReady: false` in `src/lib/route-registry.ts` until the items below are confirmed and supplied by the site owner.

## Required Owner Inputs Before Publication

1. **Operator / Publisher Identity**
   - [ ] Legal name (individual or company) operating `ThingsToDrawToday.com`.
   - [ ] Short factual bio / publisher statement for `/about` (optional; zero invented staff or credentials).

2. **Verified Contact Channel (`/contact`)**
   - [ ] Real monitored contact email address.
   - [ ] Server-side delivery endpoint configured (`CONTACT_ENDPOINT_URL` or dedicated Next.js API route) with spam protection and rate limiting.
   - [ ] Explicit owner permission before sending any live test message.
   - [ ] Only after live delivery is verified: flip `contact` to `releaseReady: true` (this automatically reveals `/contact` in `SiteFooter`, `/editorial-approach`, and the drawing reference dialog feedback link).

3. **Artwork & AI-Assisted Asset Permissions (`/editorial-approach` & `/terms`)**
   - [ ] Confirm permitted uses for visitors (personal sketching, classrooms, non-commercial sharing).
   - [ ] Confirm exact attribution / licensing statement for AI-assisted and hand-checked illustrations.

4. **Data Collection, Retention & Legal Review (`/privacy` & `/terms`)**
   - [ ] Hosting provider log retention period and security log practices.
   - [ ] Governing jurisdiction / effective date for Terms of Use.
   - [ ] Dedicated privacy contact destination (may match main contact email).
   - [ ] Owner/legal review sign-off before releasing Privacy and Terms (both may stay `noindex` even after `releaseReady: true` if desired, or keep gated until approved).

5. **Analytics & Search Console (Optional)**
   - [ ] Decision on keeping analytics off vs. enabling `NEXT_PUBLIC_ANALYTICS_ENABLED=true` with a registered adapter and consent flow.
   - [ ] Optional `GOOGLE_SITE_VERIFICATION` env token (never commit secrets to git).

## Page Readiness Snapshot (Post-Prompt 42)

| Route | Public Copy Status | Indexability Recommendation After Owner Sign-Off | Current `releaseReady` |
|---|---|---|---|
| `/about` | Verified copy complete; zero placeholders | Eligible for `index` once operator identity confirmed | `false` |
| `/editorial-approach` | Verified AI-assistance, 4 review flags & correction flow complete | Eligible for `index` once owner approves | `false` |
| `/contact` | Form wired with Zod + mock-sink tests; disabled without endpoint | Keep hidden & `noindex` until live endpoint works | `false` |
| `/privacy` | Accurate to `ttd:saved-drawings:v1`, delete controls & disabled analytics | May remain `noindex` | `false` |
| `/terms` | Clean personal-practice / redistribution copy; no invented law claims | May remain `noindex` | `false` |
