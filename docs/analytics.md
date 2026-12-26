# Analytics Architecture & Event Reference

ThingsToDrawToday.com uses a privacy-conscious event abstraction in `src/lib/analytics.ts`. Third-party delivery is **disabled by default** until:

1. `NEXT_PUBLIC_ANALYTICS_ENABLED=true` is set in the hosting environment.
2. Applicable user consent is granted via `setAnalyticsConsent(true)`.
3. A concrete transport adapter is registered via `registerAnalyticsAdapter(...)`.

No raw personal search query strings, names, emails, or account identifiers are allowed in event payloads. Duplicate events sharing the same key within `1500ms` are suppressed automatically. Distinct deliberate rolls in `HomeHero` and `ExpandedGenerator` pass a monotonic per-click `dedupeKey` (`roll_request:<surface>:<seq>` and `roll_result:<surface>:<seq>`) so consecutive rapid rolls are never suppressed.

## Wired Components

- `HomeHero` (`src/components/home/home-hero.tsx`): `discovery_view`, `roll_request`, `roll_result`, `filter_apply`, `zero_results`
- `ExpandedGenerator` (`src/components/generator/expanded-generator.tsx`): `discovery_view`, `roll_request`, `roll_result`, `filter_apply`, `zero_results`
- `CategoryExplorer` (`src/components/home/category-explorer.tsx`): `category_select`
- `DrawingDialogProvider` (`src/components/drawings/drawing-dialog-provider.tsx`): `drawing_open`, `related_drawing_click`
- `SeeHowItStarts` (`src/components/home/see-how-it-starts.tsx`): `step_reveal`
- `SearchDialog` (`src/components/search/search-dialog.tsx`): `search_complete`, `zero_results` (debounced `350ms`, zero raw query text)
- `SavedDrawingsProvider` (`src/components/drawings/saved-drawings-provider.tsx`): `save_drawing`, `remove_saved_drawing`
- `FiveMinuteChallenge` (`src/components/home/five-minute-challenge.tsx`): `challenge_start`
- `DrawingGuidesSection` (`src/components/home/drawing-guides-section.tsx`): `guide_open`

## Supported Events

| Event | Payload Fields | Notes |
| --- | --- | --- |
| `discovery_view` | `surface`, `itemCount?` | Fired when a discovery section/page loads |
| `roll_request` | `surface`, `hasFilters`, `isSurprise?` | Before selecting a random prompt |
| `roll_result` | `drawingId`, `category`, `outsideFilters?` | After a prompt is displayed |
| `filter_apply` | `surface`, `filterKey`, `activeCount` | Filter group toggled |
| `category_select` | `categoryId`, `resultCount` | Subject tile selected |
| `drawing_open` | `drawingId`, `source` | Reference dialog opened |
| `step_reveal` | `drawingId`, `step` | Construction stage revealed |
| `related_drawing_click` | `fromDrawingId`, `toDrawingId` | Related drawing navigation |
| `search_complete` | `queryLength`, `resultCount`, `hasMatches` | Never sends raw search text |
| `zero_results` | `surface`, `queryLength?`, `activeFilterCount?` | Empty search/filter state |
| `save_drawing` | `drawingId`, `source` | Heart toggle saved locally |
| `remove_saved_drawing` | `drawingId`, `source` | Removed from localStorage |
| `challenge_start` | `challengeId`, `drawingId` | Creative challenge engaged |
| `guide_open` | `guideId`, `source` | Mini-guide/lesson opened |

## Search Console Verification

Set `GOOGLE_SITE_VERIFICATION` in your hosting environment variables to emit `<meta name="google-site-verification" ...>`. Never commit verification tokens directly to source control.

## Testing

Unit checks in `scripts/test-production-readiness.mjs` verify:
- All 14 events typecheck and track cleanly when an adapter is registered and consent is granted.
- Calls return `false` by default (disabled + no consent).
- Duplicate emissions within `1500ms` are suppressed.
- `search_complete` accepts only `queryLength`/`resultCount`/`hasMatches` (no raw text field).
