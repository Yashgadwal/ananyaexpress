const fs = require('fs');
const path = require('path');
const { renderBlogArticleHtml, toIsoDate } = require('./blog-template');

const ROOT = path.resolve(__dirname, '..');
const DB_PATH = path.join(__dirname, 'content-db.json');

// Load existing BLOG_DATA from js/blog-data.js
const blogDataCode = fs.readFileSync(path.join(ROOT, 'js/blog-data.js'), 'utf8');
const fn = new Function(blogDataCode + '; return BLOG_DATA;');
const existingData = fn();

function stripHtml(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function inferLocation(slug, title) {
  const s = `${slug} ${title}`.toLowerCase();
  if (s.startsWith('indore-') && !s.includes('ujjain')) return 'Indore';
  if (s.includes('indore') && s.includes('ujjain')) return 'Ujjain & Indore';
  return 'Ujjain';
}

const entries = Object.values(existingData);
const db = {
  version: 1,
  updatedAt: '2026-12-17',
  articles: {}
};

for (const art of entries) {
  const words = stripHtml(art.content).split(/\s+/).filter(Boolean).length;
  const targetLocation = art.targetLocation || inferLocation(art.slug, art.title);
  db.articles[art.slug] = {
    slug: art.slug,
    title: art.title,
    seoTitle: art.seoTitle || `${art.title} - Ananya Express`,
    primaryKeyword: art.primaryKeyword || art.slug.replace(/-/g, ' '),
    secondaryKeywords: art.secondaryKeywords || [],
    targetLocation,
    url: `https://www.ananyaexpress.in/blog/${art.slug}`,
    relativeUrl: `/blog/${art.slug}`,
    publicationDate: toIsoDate(art.isoDate || art.date),
    displayDate: art.date,
    category: art.category,
    author: art.author || 'Ananya Express Editorial',
    readingTime: art.readingTime || `${Math.max(4, Math.round(words / 180))} min read`,
    image: art.image,
    excerpt: art.excerpt,
    wordCount: words,
    status: 'published',
    content: art.content
  };
}

fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

// Also generate static /blog/<slug>.html for all existing 23 articles
const blogDir = path.join(ROOT, 'blog');
if (!fs.existsSync(blogDir)) fs.mkdirSync(blogDir, { recursive: true });

const allList = Object.values(db.articles);
for (const art of allList) {
  const related = allList.filter(x => x.slug !== art.slug).slice(0, 3);
  const html = renderBlogArticleHtml({
    ...art,
    date: art.displayDate,
    isoDate: art.publicationDate,
    metaDescription: art.excerpt
  }, related);
  fs.writeFileSync(path.join(blogDir, `${art.slug}.html`), html, 'utf8');
}

console.log(`Initialized content-db.json with ${allList.length} articles and generated static /blog/<slug>.html files.`);
