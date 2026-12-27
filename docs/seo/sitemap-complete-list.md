# Complete Sitemap List — ThingsToDrawToday.com

Reference inventory generated directly from [route-registry.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/route-registry.ts) and verified live against `http://127.0.0.1:3005` on `2026-12-27`.

> **Important Indexability Rule:** `src/app/sitemap.ts` intentionally **excludes** `noindex` and unapproved routes.
> - In **`preview` mode** (`TTD_CONTENT_MODE=preview`), `/sitemap.xml` returns an empty `<urlset>` and every page serves `noindex, nofollow` (`<meta name="robots">` + `X-Robots-Tag`).
> - In **`public` mode** (`TTD_CONTENT_MODE=public`), `/sitemap.xml` emits **only** `releaseReady: true` canonical URLs (currently **2 URLs**: `/` and `/random-things-to-draw`).
> - The full 25-URL XML block below is a **planning/reference list** for post-review release — do **not** bypass `releaseReady` to publish unfinished pages into production `sitemap.xml`.

## Complete Route Inventory (`25` Registered Routes)

| # | URL | Group | `releaseReady` | Public `sitemap.xml` | Preview `sitemap.xml` | `changefreq` | `priority` | Primary Keyword |
| ---: | --- | --- | :---: | :---: | :---: | :---: | :---: | --- |
| 1 | `https://thingstodrawtoday.com` | Core | `true` | Included | Excluded | `weekly` | `1.0` | things to draw |
| 2 | `https://thingstodrawtoday.com/random-things-to-draw` | Tool | `true` | Included | Excluded | `weekly` | `0.9` | random things to draw |
| 3 | `https://thingstodrawtoday.com/drawing-prompt-generator` | Tool | `false` | Excluded | Excluded | `weekly` | `0.85` | drawing prompt generator |
| 4 | `https://thingstodrawtoday.com/easy-things-to-draw` | Collection | `false` | Excluded | Excluded | `weekly` | `0.8` | easy things to draw |
| 5 | `https://thingstodrawtoday.com/cute-things-to-draw` | Collection | `false` | Excluded | Excluded | `weekly` | `0.8` | cute things to draw |
| 6 | `https://thingstodrawtoday.com/things-to-draw-when-bored` | Collection | `false` | Excluded | Excluded | `weekly` | `0.8` | things to draw when bored |
| 7 | `https://thingstodrawtoday.com/cool-things-to-draw` | Collection | `false` | Excluded | Excluded | `weekly` | `0.8` | cool things to draw |
| 8 | `https://thingstodrawtoday.com/fun-things-to-draw` | Collection | `false` | Excluded | Excluded | `weekly` | `0.8` | fun things to draw |
| 9 | `https://thingstodrawtoday.com/objects-to-draw` | Subject Hub | `false` | Excluded | Excluded | `weekly` | `0.75` | objects to draw |
| 10 | `https://thingstodrawtoday.com/animals-to-draw` | Subject Hub | `false` | Excluded | Excluded | `weekly` | `0.75` | animals to draw |
| 11 | `https://thingstodrawtoday.com/nature-drawing-ideas` | Subject Hub | `false` | Excluded | Excluded | `weekly` | `0.75` | nature drawing ideas |
| 12 | `https://thingstodrawtoday.com/space-drawing-ideas` | Subject Hub | `false` | Excluded | Excluded | `weekly` | `0.75` | space drawing ideas |
| 13 | `https://thingstodrawtoday.com/food-drawing-ideas` | Subject Hub | `false` | Excluded | Excluded | `weekly` | `0.75` | food drawing ideas |
| 14 | `https://thingstodrawtoday.com/fantasy-drawing-ideas` | Subject Hub | `false` | Excluded | Excluded | `weekly` | `0.75` | fantasy drawing ideas |
| 15 | `https://thingstodrawtoday.com/guides/drawing-with-shapes` | Guide | `false` | Excluded | Excluded | `monthly` | `0.75` | drawing with basic shapes |
| 16 | `https://thingstodrawtoday.com/how-to-draw-cute-things` | Guide | `false` | Excluded | Excluded | `monthly` | `0.7` | how to draw cute things |
| 17 | `https://thingstodrawtoday.com/guides/how-to-draw-a-moon` | Guide | `false` | Excluded | Excluded | `monthly` | `0.7` | how to draw a moon |
| 18 | `https://thingstodrawtoday.com/guides/how-to-draw-a-star` | Guide | `false` | Excluded | Excluded | `monthly` | `0.7` | how to draw a star |
| 19 | `https://thingstodrawtoday.com/pencil-drawing-ideas` | Collection | `false` | Excluded | Excluded | `monthly` | `0.7` | pencil drawing ideas |
| 20 | `https://thingstodrawtoday.com/hard-things-to-draw` | Collection | `false` | Excluded | Excluded | `monthly` | `0.7` | hard things to draw |
| 21 | `https://thingstodrawtoday.com/about` | Info | `false` | Excluded | Excluded | `yearly` | `0.3` | brand / about |
| 22 | `https://thingstodrawtoday.com/editorial-approach` | Info | `false` | Excluded | Excluded | `yearly` | `0.3` | editorial policy |
| 23 | `https://thingstodrawtoday.com/contact` | Info | `false` | Excluded | Excluded | `yearly` | `0.3` | contact |
| 24 | `https://thingstodrawtoday.com/privacy` | Info | `false` | Excluded | Excluded | `yearly` | `0.2` | privacy policy |
| 25 | `https://thingstodrawtoday.com/terms` | Info | `false` | Excluded | Excluded | `yearly` | `0.2` | terms of use |

## Intentionally Excluded Non-Indexable States
- Filter combinations, search queries, saved drawings (`localStorage`), generator roll results, and drawing reference dialogs (`role="dialog"`).
- API routes (`/api/drawings/[id]`, `/api/drawings/batch`).
- Unapproved/draft asset paths under `staging/`.

## Full Reference XML Sitemap (`25` Canonical URLs)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://thingstodrawtoday.com</loc>
    <changefreq>weekly</changefreq>
    <priority>1</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/random-things-to-draw</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/drawing-prompt-generator</loc>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/easy-things-to-draw</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/cute-things-to-draw</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/things-to-draw-when-bored</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/cool-things-to-draw</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/fun-things-to-draw</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/objects-to-draw</loc>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/animals-to-draw</loc>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/nature-drawing-ideas</loc>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/space-drawing-ideas</loc>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/food-drawing-ideas</loc>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/fantasy-drawing-ideas</loc>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/guides/drawing-with-shapes</loc>
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/how-to-draw-cute-things</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/guides/how-to-draw-a-moon</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/guides/how-to-draw-a-star</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/pencil-drawing-ideas</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/hard-things-to-draw</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/about</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/editorial-approach</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/contact</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/privacy</loc>
    <changefreq>yearly</changefreq>
    <priority>0.2</priority>
  </url>
  <url>
    <loc>https://thingstodrawtoday.com/terms</loc>
    <changefreq>yearly</changefreq>
    <priority>0.2</priority>
  </url>
</urlset>
```

## Technical Note (Next.js 16)
- `src/app/sitemap.ts` renders statically (`○ /sitemap.xml`) with `cacheComponents: true` because it does **not** call `new Date()`.
- Add explicit `lastModified` ISO dates derived from real editorial updates (not `new Date()`) once routes are published. Google ignores `changeFrequency` and `priority` in modern Search Console parsing, so accurate `lastModified` timestamps are the main signal to add later.
