# Ananya Express – Phase 1 Technical & On-Page SEO Audit Report

**Audit Date:** 2026-12-17  
**Target Domain:** `https://www.ananyaexpress.in/` (also resolving at `https://ananyaexpress.in/`)  
**Backup Created:** Git branch `backup-pre-seo-2026-12-17`

## 1. Infrastructure & Stack Identified
- **Hosting:** Vercel static deployment (`vercel.json` with `"cleanUrls": true`, `"trailingSlash": false`, `"outputDirectory": "."`)
- **Source Repository:** `Y:\ananya-express` (`https://github.com/Yashgadwal/ananyaexpress.git`)
- **CMS / Content Store:** Static HTML + JS data objects (`js/data.js`, `js/blog-data.js`)
- **Analytics / Search Console:** Google Search Console HTML verification meta tags present in `<head>`, **no Google Analytics (GA4) tracking tag installed**, and **no GSC API / GBP API credentials connected in local environment**.

## 2. Critical Technical SEO Problems Identified

1. **Client-Side Only Blog Rendering (`blog-detail.html?slug=...`)**
   - All 23 existing articles in `js/blog-data.js` were only reachable via query-parameter URLs on a single `blog-detail.html` shell.
   - `blog-detail.html` had a static `<title>Travel Article - Ananya Express</title>`, missing `<meta name="description">`, missing `<link rel="canonical">`, hardcoded H1, and empty `#blog-content` prior to JS execution.
   - **Fix:** Generate dedicated, crawlable static HTML pages at `/blog/<slug>.html` (served cleanly at `/blog/<slug>` via Vercel `cleanUrls`) with full SSR-equivalent HTML, unique titles, meta descriptions, canonicals, Open Graph tags, and `BlogPosting` + `FAQPage` + `BreadcrumbList` JSON-LD schema, while keeping `blog-detail.html?slug=...` redirecting/canonicalizing safely so no existing links break.

2. **Redirected `.html` URLs in `sitemap.xml`**
   - Because `vercel.json` sets `"cleanUrls": true`, every `.html` URL (`fleet.html`, `packages.html`, `blog.html`, etc.) returns HTTP **308 Permanent Redirect** to its extensionless path (`/fleet`, `/packages`, `/blog`).
   - All of those redirected `.html` URLs were listed in `sitemap.xml`, violating sitemap best practices.
   - **Fix:** Rebuild `sitemap.xml` dynamically using clean canonical URLs (`/fleet`, `/packages`, `/blog/<slug>`, `/taxi-service-in-ujjain`, etc.) and automate XML validation.

3. **Zero Structured Data (JSON-LD Schema) Across All 11 Pages**
   - `index.html`, `fleet.html`, `packages.html`, `blog.html`, `review.html`, and all other pages had 0 JSON-LD blocks.
   - **Fix:** Add `LocalBusiness` / `TravelAgency` / `TaxiService`, `FAQPage`, `BreadcrumbList`, `CollectionPage`, and `BlogPosting` JSON-LD schemas across core pages, all 10 location landing pages, and all blog articles.

4. **Missing Canonical Tags & Open Graph Metadata**
   - 8 of 11 HTML pages lacked `<link rel="canonical">`.
   - 10 of 11 HTML pages lacked Open Graph (`og:*`) and Twitter card tags.
   - **Fix:** Add canonical URLs (`https://www.ananyaexpress.in/...`) and Open Graph tags consistently across every page.

5. **Duplicate Host Resolution (`ananyaexpress.in` vs `www.ananyaexpress.in`)**
   - Both `https://ananyaexpress.in/` and `https://www.ananyaexpress.in/` return HTTP 200 without redirecting to a single canonical host.
   - **Fix:** Standardize all canonicals, `robots.txt`, `sitemap.xml`, and schema URLs on `https://www.ananyaexpress.in/` (matching existing GSC verification & sitemap), and note Vercel domain primary-redirect configuration in pending items if DNS/Vercel dashboard manages the apex redirect.

6. **Outdated / Inconsistent Google Business Profile Links**
   - `index.html` and `js/data.js` pointed to `https://maps.google.com/?q=Adarsh+Nagar+Nagziri+Dewas+Road+Ujjain`.
   - `links.html` and `review.html` pointed to an older `https://share.google/Ggm5bgu4egVexeSCQ`.
   - **Fix:** Standardize all Google Business Profile links to `https://share.google/eKSkWlv0mxRZNX9H1` with descriptive contextual anchor text `"View Ananya Express on Google Maps"`.

7. **Missing Indore Coverage & Missing Commercial Location Landing Pages**
   - Homepage title, metadata, hero, and service cards only targeted Ujjain, with zero dedicated landing pages for Ujjain or Indore commercial taxi/car rental/tour intents.
   - **Fix:** Update homepage title/meta/service areas to cover both Ujjain and Indore legitimately (head office in Ujjain, 24/7 dispatch/pickup across Ujjain & Indore including Indore Airport IDR), and build all 10 dedicated location service landing pages.

8. **Thin / Overlapping Existing Blog Content & Homepage Blog Link Issue**
   - Homepage "Our Travel Blog" section cards all linked generically to `blog.html` instead of individual articles.
   - Three older articles (`mahakal-bhasma-aarti-guide`, `ujjain-to-omkareshwar-road-trip`, `top-10-tourist-places-ujjain`) were thin (139–219 words).
   - **Fix:** Link homepage blog cards directly to static `/blog/<slug>` pages and enrich/differentiate internal linking while preserving existing slugs.

9. **Render-Blocking Tailwind CDN & Large Uncompressed Images**
   - 9 of 11 pages load `https://cdn.tailwindcss.com` JIT compiler in `<head>` (`css/tailwind.css` in repo is stale and missing newer utility classes like `aspect-video` and `line-clamp-2`).
   - Several image files in `images/` exceed 900 KB–1.2 MB.
   - **Recommendation:** Keep `cdn.tailwindcss.com` short-term to preserve layout integrity while adding `preconnect` hints, and schedule a proper Tailwind v4 CLI build + WebP/JPEG compression pass in future optimization.

## 3. Follow-Up Live Audit & Fixes (2026-12-26)
- **Backup Created:** Git branch `backup-pre-seo-2026-12-26`
- **Apex Root Redirect Bug Fixed:** `https://ananyaexpress.in/` still returned HTTP 200 OK while subpaths returned 308 because `/:path*` did not intercept `/`. Added an explicit `"source": "/"` apex-to-`www` 308 redirect rule in `vercel.json`.
- **Non-Canonical Sitemap URLs Removed:** `vehicle-detail?id=veh-1..5` (canonical `/fleet`) and `package-detail?id=pkg-1..3` (canonical `/packages`) were previously included in `sitemap.xml` via `build-sitemap.js`. Excluded them so `sitemap.xml` lists strictly canonical, indexable URLs.
- **Redirecting `.html` Links in Location Pages Cleaned:** Updated `/vehicle-detail.html?id=...` references inside `location-template.js` to clean `/vehicle-detail?id=...` URLs.
- **Remaining Pending External Access:** Google Search Console API, Google Analytics (GA4) measurement ID, and Google Business Profile API credentials are not configured in this environment.

## 4. Infrastructure & Legacy Content Enrichment Pass (2026-12-26)
- **Blog Template & Schema Upgrades (`seo-system/blog-template.js`):** Added `dateModified`, `wordCount`, `articleSection`, and `keywords` to `BlogPosting` JSON-LD; added dual-city service linking for `Ujjain & Indore` articles; expanded the blog footer with crawlable internal navigation links (`/`, `/taxi-service-in-ujjain`, `/taxi-service-in-indore`, `/fleet`, `/packages`, `/sitemap`); added `decoding="async"` on featured blog images.
- **Sitemap & Update Tracking (`seo-system/build-sitemap.js`, `seo-system/publish-engine.js`):** Added `updatedAt` tracking so enriched/updated articles emit accurate `lastmod` dates in `sitemap.xml` and `dateModified` in structured data.
- **Legacy Thin-Article Enrichment:** Expanded the 3 thinnest legacy posts (`ujjain-to-omkareshwar-road-trip` 139→1,054 words, `top-10-tourist-places-ujjain` 176→1,028 words, `mahakal-bhasma-aarti-guide` 219→1,010 words) with unique meta descriptions, 4 visible + JSON-LD FAQs each, contextual internal links, and Google Maps profile links. Note: 20 older Jan–Feb 2026 posts (292–682 words) remain in the backlog for progressive enrichment.
