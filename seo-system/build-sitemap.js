const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DOMAIN = 'https://www.ananyaexpress.in';
const DB_PATH = path.join(__dirname, 'content-db.json');

function xmlEscape(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getHtmlLastMod(filePath, fallback = '2026-12-17') {
  try {
    const stat = fs.statSync(filePath);
    return stat.mtime.toISOString().split('T')[0];
  } catch {
    return fallback;
  }
}

function isNoIndex(filePath) {
  const txt = fs.readFileSync(filePath, 'utf8');
  return /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(txt);
}

function buildSitemap() {
  const db = fs.existsSync(DB_PATH)
    ? JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
    : { articles: {} };

  const urls = [];
  const seenLocs = new Set();

  function addUrl({ loc, lastmod, changefreq = 'weekly', priority = '0.8', images = [] }) {
    if (seenLocs.has(loc)) return;
    seenLocs.add(loc);
    urls.push({ loc, lastmod, changefreq, priority, images });
  }

  // 1. Core pages (clean URLs matching vercel.json cleanUrls: true)
  const corePriority = {
    'index.html': { clean: '/', priority: '1.0', changefreq: 'daily' },
    'fleet.html': { clean: '/fleet', priority: '0.9', changefreq: 'weekly' },
    'packages.html': { clean: '/packages', priority: '0.9', changefreq: 'weekly' },
    'blog.html': { clean: '/blog', priority: '0.9', changefreq: 'daily' },
    'review.html': { clean: '/review', priority: '0.8', changefreq: 'weekly' },
    'links.html': { clean: '/links', priority: '0.7', changefreq: 'weekly' },
    'sitemap.html': { clean: '/sitemap', priority: '0.6', changefreq: 'weekly' },
    'policies.html': { clean: '/policies', priority: '0.5', changefreq: 'monthly' }
  };

  for (const [file, meta] of Object.entries(corePriority)) {
    const fp = path.join(ROOT, file);
    if (!fs.existsSync(fp) || isNoIndex(fp)) continue;
    addUrl({
      loc: `${DOMAIN}${meta.clean}`,
      lastmod: getHtmlLastMod(fp),
      changefreq: meta.changefreq,
      priority: meta.priority,
      images: file === 'index.html'
        ? [
            { loc: `${DOMAIN}/images/ananya_logo.png`, title: 'Ananya Express Tours and Travels Logo' },
            { loc: `${DOMAIN}/images/ujjain_temple_hero_bg.jpg`, title: 'Ananya Express Ujjain & Indore Taxi Service' }
          ]
        : []
    });
  }

  // 2. All root-level location landing pages & any other indexable root HTML
  const skipRoot = new Set([...Object.keys(corePriority), 'blog-detail.html', 'vehicle-detail.html', 'package-detail.html']);
  const rootFiles = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !skipRoot.has(f)).sort();
  for (const file of rootFiles) {
    const fp = path.join(ROOT, file);
    if (isNoIndex(fp)) continue;
    const slug = file.replace(/\.html$/, '');
    const html = fs.readFileSync(fp, 'utf8');
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const ogImgMatch = html.match(/property=["']og:image["']\s+content=["']([^"']+)["']/i);
    addUrl({
      loc: `${DOMAIN}/${slug}`,
      lastmod: getHtmlLastMod(fp),
      changefreq: 'weekly',
      priority: '0.9',
      images: ogImgMatch ? [{ loc: ogImgMatch[1], title: titleMatch ? titleMatch[1].replace(/&amp;/g, '&').trim() : slug }] : []
    });
  }

  // 3. Vehicle & package detail query URLs (live indexable product/package URLs)
  for (let i = 1; i <= 5; i++) {
    addUrl({
      loc: `${DOMAIN}/vehicle-detail?id=veh-${i}`,
      lastmod: '2026-12-17',
      changefreq: 'monthly',
      priority: '0.7'
    });
  }
  for (let i = 1; i <= 3; i++) {
    addUrl({
      loc: `${DOMAIN}/package-detail?id=pkg-${i}`,
      lastmod: '2026-12-17',
      changefreq: 'weekly',
      priority: '0.8'
    });
  }

  // 4. Static Blog Articles (/blog/<slug>)
  const blogDir = path.join(ROOT, 'blog');
  if (fs.existsSync(blogDir)) {
    const blogFiles = fs.readdirSync(blogDir).filter(f => f.endsWith('.html')).sort();
    for (const file of blogFiles) {
      const fp = path.join(blogDir, file);
      if (isNoIndex(fp)) continue;
      const slug = file.replace(/\.html$/, '');
      const art = db.articles && db.articles[slug];
      if (art && art.status === 'draft') continue;
      const lastmod = (art && art.publicationDate) || getHtmlLastMod(fp);
      const imgRel = (art && art.image ? art.image.replace(/^\/+/, '') : 'images/mahakal_lok.jpg');
      addUrl({
        loc: `${DOMAIN}/blog/${slug}`,
        lastmod,
        changefreq: 'weekly',
        priority: '0.8',
        images: [
          {
            loc: `${DOMAIN}/${imgRel}`,
            title: (art && art.title) || slug,
            caption: (art && art.excerpt) || ''
          }
        ]
      });
    }
  }

  // Build XML
  const entriesXml = urls.map(u => {
    const imgsXml = (u.images || []).map(img => `
    <image:image>
      <image:loc>${xmlEscape(img.loc)}</image:loc>${img.title ? `\n      <image:title>${xmlEscape(img.title)}</image:title>` : ''}${img.caption ? `\n      <image:caption>${xmlEscape(img.caption)}</image:caption>` : ''}
    </image:image>`).join('');
    return `  <url>
    <loc>${xmlEscape(u.loc)}</loc>
    <lastmod>${xmlEscape(u.lastmod)}</lastmod>
    <changefreq>${xmlEscape(u.changefreq)}</changefreq>
    <priority>${xmlEscape(u.priority)}</priority>${imgsXml}
  </url>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
                            http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${entriesXml}
</urlset>
`;

  // Basic XML validation
  if (!xml.startsWith('<?xml') || !xml.includes('</urlset>')) {
    throw new Error('Generated sitemap XML failed structure check');
  }
  const openCount = (xml.match(/<url>/g) || []).length;
  const closeCount = (xml.match(/<\/url>/g) || []).length;
  if (openCount !== closeCount || openCount === 0) {
    throw new Error(`XML tag mismatch: <url>=${openCount}, </url>=${closeCount}`);
  }
  // Check for bare & not followed by entity
  if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(xml)) {
    throw new Error('Generated sitemap XML contains unescaped ampersand (&)');
  }

  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml, 'utf8');
  console.log(`sitemap.xml rebuilt & validated: ${urls.length} clean indexable URLs.`);
  syncHtmlSitemap(db);
  return { count: urls.length, urls };
}

function syncHtmlSitemap(db) {
  const smHtmlPath = path.join(ROOT, 'sitemap.html');
  if (!fs.existsSync(smHtmlPath)) return;
  let html = fs.readFileSync(smHtmlPath, 'utf8');

  const articles = Object.values((db && db.articles) || {})
    .filter(a => a.status === 'published')
    .sort((a, b) => (b.publicationDate || '').localeCompare(a.publicationDate || ''));

  const guidesLis = articles.map(a => `            <li>
              <a href="/blog/${a.slug}" class="flex items-start justify-between text-gray-700 hover:text-secondary group transition-colors">
                <div>
                  <span class="font-semibold text-primary group-hover:text-secondary block">${xmlEscape(a.title)}</span>
                  <span class="text-xs text-gray-500">${xmlEscape(a.category)} • ${xmlEscape(a.targetLocation || 'Ujjain')} • ${xmlEscape(a.readingTime || '6 min read')}</span>
                </div>
                <i data-lucide="chevron-right" class="h-4 w-4 text-gray-400 group-hover:text-secondary group-hover:translate-x-1 transition-all mt-1 shrink-0 ml-2"></i>
              </a>
            </li>`).join('\n');

  html = html.replace(
    /(<!-- Column 4: Travel Guides & Blogs -->[\s\S]*?<ul class="space-y-3\.5 text-sm">)[\s\S]*?(<\/ul>)/,
    `$1\n${guidesLis}\n          $2`
  );

  const locationLis = [
    ['/taxi-service-in-ujjain', 'Taxi Service in Ujjain', '24/7 local, station & temple cabs'],
    ['/tours-and-travels-in-ujjain', 'Tours & Travels in Ujjain', 'Mahakal, Omkareshwar & heritage packages'],
    ['/car-rental-in-ujjain', 'Car Rental in Ujjain', 'Chauffeur-driven Dzire, Ertiga, Innova & vans'],
    ['/ujjain-local-sightseeing', 'Ujjain Local Sightseeing', '1-day 7+ sacred temples & Mahakal Lok'],
    ['/ujjain-to-indore-taxi', 'Ujjain to Indore Taxi', '55 km highway & IDR airport drops'],
    ['/ujjain-to-omkareshwar-taxi', 'Ujjain to Omkareshwar Taxi', 'Same-day & 2-day Jyotirlinga yatra'],
    ['/taxi-service-in-indore', 'Taxi Service in Indore', 'Airport, local sightseeing & outstation cabs'],
    ['/tours-and-travels-in-indore', 'Tours & Travels in Indore', 'MP circuits starting from Indore'],
    ['/car-rental-in-indore', 'Car Rental in Indore', 'Corporate, wedding & family car hire'],
    ['/indore-to-ujjain-taxi', 'Indore to Ujjain Taxi', 'Direct IDR Airport & city to Mahakal cabs']
  ].map(([href, name, sub]) => `            <li>
              <a href="${href}" class="flex items-start justify-between text-gray-700 hover:text-secondary group transition-colors">
                <div>
                  <span class="font-semibold text-primary group-hover:text-secondary block">${name}</span>
                  <span class="text-xs text-gray-500">${sub}</span>
                </div>
                <i data-lucide="chevron-right" class="h-4 w-4 text-gray-400 group-hover:text-secondary group-hover:translate-x-1 transition-all mt-1"></i>
              </a>
            </li>`).join('\n');

  html = html.replace(
    /(<!-- Column 5: Popular Taxi Services[\s\S]*?<ul class="space-y-3\.5 text-sm">)[\s\S]*?(<\/ul>)/,
    `$1\n${locationLis}\n          $2`
  );

  fs.writeFileSync(smHtmlPath, html, 'utf8');
  console.log(`Updated sitemap.html with ${articles.length} travel guides and 10 location service pages.`);
}

if (require.main === module) {
  buildSitemap();
}

module.exports = { buildSitemap };
