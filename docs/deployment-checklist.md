# Deployment Checklist & Rollback Plan

> No hosting provider is currently configured in this repository (no `.env*`, `vercel.json`, `wrangler.*`, or git remote). Do **not** deploy to production until explicit owner authorization and required credentials/details are supplied.

## Pre-Deployment Checklist

- [ ] **Owner information**: Replace placeholder notices on `/about`, `/editorial-approach`, `/contact`, `/privacy`, and `/terms` with verified owner details, real contact email/form handler, jurisdiction, and legal review.
- [ ] **Contact endpoint**: Configure a server-side contact handler with spam protection before enabling the disabled form in `src/app/contact/page.tsx`.
- [ ] **Editorial approval**: Review and verify `instructionsApproved`, `difficultyVerified`, and `timeVerified` flags in `src/data/drawings/*.json` before changing `status` to `"published"`.
- [ ] **Collection depth before indexing**: Expand Easy (`7 / 12+`) and Cute (`5 / 12+`) collections before switching their routes from `robots: { index: false, follow: true }` to `index: true` and adding them to `src/app/sitemap.ts`.
- [ ] **Environment variables**:
  - `GOOGLE_SITE_VERIFICATION` (optional, Search Console token)
  - `NEXT_PUBLIC_ANALYTICS_ENABLED` (`"false"` until adapter + consent flow are configured)
- [ ] **Domain & HTTPS**: Confirm primary hostname `https://thingstodrawtoday.com`, redirect `www.` → apex (301/308), and enforce HTTPS.
- [ ] **Trailing-slash policy**: Site uses Next.js default no-trailing-slash URLs consistently across canonicals, `sitemap.xml`, `robots.txt`, and JSON-LD.
- [ ] **Asset & cache check**: Verify `public/images/drawings/*/*.webp` and `public/images/branding/og-image.png` are served with cache headers and Next.js Image Optimization works on the chosen host.
- [ ] **Draft safety**: Confirm `getPublishedDrawings()` and `filterDrawings()` block drafts in production (note `getHomepageSeedDrawings()` intentionally serves `illustrationApproved` items during pre-launch review until records are published).
- [ ] **Starter asset cleanup**: Remove unused template SVGs (`public/{file,globe,next,vercel,window}.svg`) and generic `src/app/favicon.ico` if undesired (`src/app/icon.svg` and `src/app/apple-icon.png` are already branded).

## Quality Gates Before Release

```bash
npm run validate:data
npm run test:readiness
npx tsc --noEmit
npm run lint
npm run build
```

## Rollback Procedure

1. **Instant deployment rollback (preferred)**: Promote the previous known-good production build/deployment in your hosting dashboard (Vercel/Cloudflare/host UI).
2. **Git rollback**: Create a revert commit (`git revert <bad-sha>`) on the release branch and redeploy through CI; never force-push main.
3. **Emergency SEO safety**: If a broken draft route is accidentally indexed, revert its `robots` directive to `{ index: false, follow: true }`, remove it from `src/app/sitemap.ts`, and redeploy.
4. **Post-rollback smoke test**: Verify `HTTP 200` on `/`, `/random-things-to-draw`, `/robots.txt`, `/sitemap.xml`, `HTTP 404` on an unknown path, and confirm Roll a Drawing + Search + Saved Drawings work cleanly.
