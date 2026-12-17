# Ananya Express Autonomous Daily SEO Workflow

## Schedule
- **Frequency:** Daily at 09:00 AM IST (`0 9 * * *`)
- **Distribution:** 2 articles targeting Ujjain + 1 article targeting Indore (3 articles/day, ~90/month)

## Daily Execution Steps
1. Read `Y:\ananya-express\seo-system\content-db.json`, `Y:\ananya-express\seo-system\keyword-map.json`, and `Y:\ananya-express\seo-system\topic-queue.json`.
2. Select 3 non-duplicate topics (2 Ujjain, 1 Indore) that do not overlap with existing articles or reserved commercial landing page keywords.
3. Author 3 complete HTML articles (1000–1800 words each) in a JSON batch file at `Y:\antigravity\scratch\daily-batch-YYYY-MM-DD.json`:
   - Unique SEO title, clean slug, 90–175 char meta description, 1 primary keyword, 3–5 secondary keywords
   - Descriptive H2/H3 structure, location-specific details, FAQs array + FAQ section, internal links to relevant location landing pages (`/taxi-service-in-ujjain`, `/taxi-service-in-indore`, etc.), booking CTA (8269743434 / 7898328181 / WhatsApp), verified image from `/images/`
   - Contextual Google Business Profile link (`https://share.google/eKSkWlv0mxRZNX9H1`) with anchor text `"View Ananya Express on Google Maps"`
4. Run `node Y:\ananya-express\seo-system\publish-from-file.js Y:\antigravity\scratch\daily-batch-YYYY-MM-DD.json`.
   - Articles failing quality/similarity/cannibalization checks are automatically saved to `seo-system/drafts/` instead of publishing.
5. Update `seo-system/topic-queue.json` (remove published topics, add fresh researched topics).
6. Commit & push changes from `Y:\ananya-express` to `origin main`.
7. After Vercel deployment completes (~30s), run `node Y:\ananya-express\seo-system\verify-live.js <url1> <url2> <url3>` to confirm HTTP 200 on all new URLs and `sitemap.xml`.
8. Output the Phase 11 Daily Completion Report.
