const fs = require('fs');
const path = require('path');
const { renderBlogArticleHtml, toIsoDate } = require('./blog-template');
const { buildSitemap } = require('./build-sitemap');

const ROOT = path.resolve(__dirname, '..');
const DB_PATH = path.join(__dirname, 'content-db.json');
const KEYWORD_MAP_PATH = path.join(__dirname, 'keyword-map.json');
const DRAFTS_DIR = path.join(__dirname, 'drafts');
const BLOG_DIR = path.join(ROOT, 'blog');

function stripHtml(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenize(text) {
  return new Set(
    stripHtml(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 3)
  );
}

function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection++;
  }
  return intersection / (setA.size + setB.size - intersection);
}

function validateArticle(article, db, keywordMap, options = {}) {
  const errors = [];
  const minWords = options.minWords ?? 950;
  const maxWords = options.maxWords ?? 2200;

  if (!article.slug || !/^[a-z0-9-]+$/.test(article.slug)) {
    errors.push('Invalid or missing clean URL slug');
  }
  if (!article.title || article.title.length < 25) {
    errors.push('Title too short or missing');
  }
  if (!article.primaryKeyword) {
    errors.push('Missing primaryKeyword');
  }
  if (!article.metaDescription || article.metaDescription.length < 90 || article.metaDescription.length > 175) {
    errors.push(`Meta description length (${(article.metaDescription || '').length}) should be 90-175 chars`);
  }

  // Word count check
  const words = stripHtml(article.content).split(/\s+/).filter(Boolean).length;
  if (words < minWords || words > maxWords) {
    errors.push(`Word count ${words} outside target range ${minWords}-${maxWords}`);
  }

  // Structure & SEO checks
  if (!/<h2[\s>]/i.test(article.content || '')) {
    errors.push('Missing H2 headings in content');
  }
  if (!/8269743434/.test(article.content || '')) {
    errors.push('Missing booking phone/WhatsApp CTA in article content');
  }
  if (!/href=["']\/[a-z0-9-]+["']/i.test(article.content || '')) {
    errors.push('Missing internal links to service/fleet/package pages');
  }

  // Image existence check
  const imgRel = (article.image || '').replace(/^\/+/, '');
  if (!imgRel || !fs.existsSync(path.join(ROOT, imgRel))) {
    errors.push(`Featured image not found: ${article.image}`);
  }

  // Duplicate & keyword cannibalization checks
  if (db.articles[article.slug] && !options.allowUpdate) {
    errors.push(`Duplicate slug already exists: ${article.slug}`);
  }

  const normPrimary = (article.primaryKeyword || '').toLowerCase().trim();
  // Check against landing page reserved primary keywords
  for (const [url, meta] of Object.entries(keywordMap.locationLandingPages || {})) {
    if ((meta.primaryKeyword || '').toLowerCase().trim() === normPrimary) {
      errors.push(`Keyword cannibalization: "${article.primaryKeyword}" is reserved for landing page ${url}`);
    }
  }

  const newTitleTokens = tokenize(article.title);
  const newBodyTokens = tokenize(article.content);

  for (const existing of Object.values(db.articles)) {
    if (existing.slug === article.slug) continue;
    if ((existing.primaryKeyword || '').toLowerCase().trim() === normPrimary) {
      errors.push(`Duplicate primary keyword already used by /blog/${existing.slug}`);
    }
    const titleSim = jaccardSimilarity(newTitleTokens, tokenize(existing.title));
    if (titleSim > 0.72) {
      errors.push(`Title too similar (${(titleSim * 100).toFixed(0)}%) to existing article: ${existing.slug}`);
    }
    const bodySim = jaccardSimilarity(newBodyTokens, tokenize(existing.content));
    if (bodySim > 0.65) {
      errors.push(`Content overlap too high (${(bodySim * 100).toFixed(0)}%) with: ${existing.slug}`);
    }
  }

  return { valid: errors.length === 0, errors, words };
}

function syncBlogDataJs(db) {
  const articles = Object.values(db.articles)
    .filter(a => a.status === 'published')
    .sort((a, b) => (b.publicationDate || '').localeCompare(a.publicationDate || ''));

  const blogDataObj = {};
  for (const a of articles) {
    blogDataObj[a.slug] = {
      slug: a.slug,
      title: a.title,
      category: a.category,
      targetLocation: a.targetLocation,
      author: a.author,
      date: a.displayDate,
      isoDate: a.publicationDate,
      readingTime: a.readingTime,
      image: a.image,
      excerpt: a.excerpt,
      content: a.content
    };
  }

  const out = `/**
 * Ananya Express - Central Blog & Travel Guides Data Source
 * Synced automatically from seo-system/content-db.json
 * Total Published Articles: ${articles.length}
 */

const BLOG_DATA = ${JSON.stringify(blogDataObj, null, 2)};
`;
  fs.writeFileSync(path.join(ROOT, 'js/blog-data.js'), out, 'utf8');
  console.log(`Synced js/blog-data.js (${articles.length} published articles).`);
}

function escAttr(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function syncBlogHubHtml(db) {
  const articles = Object.values(db.articles)
    .filter(a => a.status === 'published')
    .sort((a, b) => (b.publicationDate || '').localeCompare(a.publicationDate || ''));

  const blogHtmlPath = path.join(ROOT, 'blog.html');
  let html = fs.readFileSync(blogHtmlPath, 'utf8');

  // Ensure canonical & CollectionPage schema
  if (!html.includes('rel="canonical"')) {
    html = html.replace(
      /<meta name="description" content="[^"]*">/,
      `<meta name="description" content="Read expert Ujjain &amp; Indore travel guides, Mahakal Darshan tips, airport taxi advice, and route itineraries from Ananya Express.">
  <link rel="canonical" href="https://www.ananyaexpress.in/blog" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="Ujjain &amp; Indore Travel Guide &amp; Taxi Tips - Ananya Express" />
  <meta property="og:description" content="Expert travel guides, Mahakal Darshan schedules, airport transfer tips, and Indore/Ujjain cab itineraries." />
  <meta property="og:url" content="https://www.ananyaexpress.in/blog" />
  <meta property="og:image" content="https://www.ananyaexpress.in/images/mahakal_lok.jpg" />`
    );
  }
  html = html.replace(
    /<title>.*?<\/title>/,
    '<title>Ujjain &amp; Indore Travel Guides &amp; Taxi Tips - Ananya Express</title>'
  );

  const schemaObj = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': 'https://www.ananyaexpress.in/blog#collection',
        name: 'Ujjain & Indore Travel Guides & Taxi Tips - Ananya Express',
        url: 'https://www.ananyaexpress.in/blog',
        description: 'Expert Ujjain and Indore travel guides, Mahakal Darshan schedules, airport transfer tips, and outstation cab itineraries.',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: articles.length,
          itemListElement: articles.slice(0, 12).map((a, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `https://www.ananyaexpress.in/blog/${a.slug}`,
            name: a.title
          }))
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.ananyaexpress.in/' },
          { '@type': 'ListItem', position: 2, name: 'Travel Blog', item: 'https://www.ananyaexpress.in/blog' }
        ]
      }
    ]
  };
  const schemaTag = `<script type="application/ld+json" id="blog-hub-schema">${JSON.stringify(schemaObj)}</script>`;
  if (/<script type="application\/ld\+json" id="blog-hub-schema">[\s\S]*?<\/script>/i.test(html)) {
    html = html.replace(/<script type="application\/ld\+json" id="blog-hub-schema">[\s\S]*?<\/script>/i, schemaTag);
  } else {
    html = html.replace('</head>', `  ${schemaTag}\n</head>`);
  }

  // Update total count in filter & initial status
  const totalPages = Math.max(1, Math.ceil(articles.length / 8));
  html = html.replace(/All \(\d+\)/g, `All (${articles.length})`);
  html = html.replace(
    /Showing 1 - \d+ of \d+ comprehensive guides/,
    `Showing 1 - ${Math.min(8, articles.length)} of ${articles.length} comprehensive guides`
  );
  html = html.replace(
    /(<span id="total-pages-num"[^>]*>)\d+(<\/span>)/,
    `$1${totalPages}$2`
  );

  // Sync static fallback cards (newest 8) for crawlers without JS
  const staticCards = articles.slice(0, 8).map(post => `      <article class="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-150 flex flex-col justify-between group">
        <div>
          <div class="aspect-video w-full overflow-hidden bg-gray-100 relative">
            <img src="${escAttr(post.image || 'images/mahakal_lok.jpg')}" alt="${escAttr(post.imageAlt || post.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            <span class="absolute top-3 left-3 bg-primary/90 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-sm shadow-sm">
              ${escAttr(post.category)}
            </span>
          </div>
          <div class="p-5 space-y-2.5">
            <div class="flex items-center justify-between text-[11px] text-gray-400">
              <span class="flex items-center"><i data-lucide="calendar" class="h-3 w-3 mr-1 text-accent"></i> ${escAttr(post.displayDate)}</span>
              <span class="flex items-center"><i data-lucide="clock" class="h-3 w-3 mr-1 text-secondary"></i> ${escAttr(post.readingTime)}</span>
            </div>
            <h3 class="text-base font-bold text-primary font-display leading-snug group-hover:text-secondary transition-colors line-clamp-2">
              <a href="/blog/${escAttr(post.slug)}">${escAttr(post.title)}</a>
            </h3>
            <p class="text-xs text-gray-600 line-clamp-3 leading-relaxed">
              ${escAttr(post.excerpt)}
            </p>
          </div>
        </div>
        <div class="p-5 pt-0 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500 bg-gray-50/50">
          <span class="font-medium text-gray-600 truncate mr-2">By ${escAttr(post.author)}</span>
          <a href="/blog/${escAttr(post.slug)}" class="text-secondary font-bold hover:text-secondary-light flex items-center shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>Read Guide</span>
            <i data-lucide="chevron-right" class="h-3.5 w-3.5 ml-0.5"></i>
          </a>
        </div>
      </article>`).join('\n');

  html = html.replace(
    /(<div id="articles-grid"[^>]*>)[\s\S]*?(<\/div>\s*\n\s*<!-- Pagination Controls -->)/,
    `$1\n${staticCards}\n    $2`
  );

  // Ensure Indore filter button exists
  if (!html.includes('data-cat="Indore"')) {
    html = html.replace(
      '<button onclick="filterCategory(\'Fleet Guide\')"',
      '<button onclick="filterCategory(\'Indore\')" class="category-btn px-3.5 py-1.5 rounded-full bg-white text-gray-600 border border-gray-200 hover:border-secondary hover:text-secondary transition-all cursor-pointer" data-cat="Indore">Indore</button>\n        <button onclick="filterCategory(\'Fleet Guide\')"'
    );
  }

  // Update filter logic + link targets in blog.html inline script to use clean /blog/<slug> URLs
  html = html.replace(
    /href="blog-detail\.html\?slug=\$\{post\.slug\}"/g,
    'href="/blog/${post.slug}"'
  );
  html = html.replace(
    /href="blog-detail\.html\?slug=([^"]+)"/g,
    'href="/blog/$1"'
  );
  if (!html.includes("target === 'indore'")) {
    html = html.replace(
      "if (target === 'fleet guide')",
      "if (target === 'indore') return (item.targetLocation || '').toLowerCase().includes('indore') || cat.includes('indore');\n        if (target === 'fleet guide')"
    );
  }

  fs.writeFileSync(blogHtmlPath, html, 'utf8');
  console.log('Updated blog.html with clean /blog/<slug> links, CollectionPage schema, static grid sync, and counts.');
}

function regenerateAllBlogHtml(db) {
  if (!fs.existsSync(BLOG_DIR)) fs.mkdirSync(BLOG_DIR, { recursive: true });
  const published = Object.values(db.articles)
    .filter(a => a.status === 'published')
    .sort((a, b) => (b.publicationDate || '').localeCompare(a.publicationDate || ''));

  for (const art of published) {
    const related = published
      .filter(x => x.slug !== art.slug)
      .sort((a, b) => {
        const scoreA = (a.targetLocation === art.targetLocation ? 2 : 0) + (a.category === art.category ? 1 : 0);
        const scoreB = (b.targetLocation === art.targetLocation ? 2 : 0) + (b.category === art.category ? 1 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 3);

    const html = renderBlogArticleHtml({
      ...art,
      date: art.displayDate,
      isoDate: art.publicationDate,
      metaDescription: art.metaDescription || art.excerpt
    }, related);
    fs.writeFileSync(path.join(BLOG_DIR, `${art.slug}.html`), html, 'utf8');
  }
  console.log(`Regenerated ${published.length} static blog HTML pages in /blog/.`);
}

function publishBatch(newArticles, options = {}) {
  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  const keywordMap = JSON.parse(fs.readFileSync(KEYWORD_MAP_PATH, 'utf8'));
  if (!fs.existsSync(DRAFTS_DIR)) fs.mkdirSync(DRAFTS_DIR, { recursive: true });

  const results = { published: [], drafts: [] };

  for (const art of newArticles) {
    const check = validateArticle(art, db, keywordMap, options);
    const isoDate = toIsoDate(art.isoDate || art.date);
    const record = {
      slug: art.slug,
      title: art.title,
      seoTitle: art.seoTitle || `${art.title} - Ananya Express`,
      primaryKeyword: art.primaryKeyword,
      secondaryKeywords: art.secondaryKeywords || [],
      targetLocation: art.targetLocation,
      url: `https://www.ananyaexpress.in/blog/${art.slug}`,
      relativeUrl: `/blog/${art.slug}`,
      publicationDate: (db.articles[art.slug] && options.allowUpdate && db.articles[art.slug].publicationDate) ? db.articles[art.slug].publicationDate : isoDate,
      ...(options.allowUpdate && db.articles[art.slug] ? { updatedAt: new Date().toISOString().split('T')[0] } : (art.updatedAt ? { updatedAt: art.updatedAt } : {})),
      displayDate: (db.articles[art.slug] && options.allowUpdate && db.articles[art.slug].displayDate) ? db.articles[art.slug].displayDate : (art.date || new Date(isoDate + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })),
      category: art.category,
      author: art.author || 'Ananya Express Editorial',
      readingTime: art.readingTime || `${Math.max(5, Math.round(check.words / 180))} min read`,
      image: art.image,
      imageAlt: art.imageAlt || art.title,
      excerpt: art.metaDescription || art.excerpt,
      metaDescription: art.metaDescription || art.excerpt,
      faqs: art.faqs || [],
      wordCount: check.words,
      status: check.valid ? 'published' : 'draft',
      validationErrors: check.errors,
      content: art.content
    };

    if (check.valid) {
      db.articles[art.slug] = record;
      results.published.push({ slug: art.slug, title: art.title, words: check.words, url: record.url, primaryKeyword: art.primaryKeyword, targetLocation: art.targetLocation });
    } else {
      fs.writeFileSync(path.join(DRAFTS_DIR, `${art.slug || 'invalid'}.json`), JSON.stringify(record, null, 2), 'utf8');
      results.drafts.push({ slug: art.slug, title: art.title, errors: check.errors });
    }
  }

  db.updatedAt = new Date().toISOString().split('T')[0];
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

  regenerateAllBlogHtml(db);
  syncBlogDataJs(db);
  syncBlogHubHtml(db);
  const sitemapRes = buildSitemap();

  return { ...results, totalSitemapUrls: sitemapRes.count };
}

module.exports = { publishBatch, validateArticle, regenerateAllBlogHtml, syncBlogDataJs, syncBlogHubHtml };
