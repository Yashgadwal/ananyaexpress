const fs = require('fs');
const path = require('path');

const SITEMAP_URL = 'https://www.ananyaexpress.in/sitemap.xml';
const ROBOTS_URL = 'https://www.ananyaexpress.in/robots.txt';
const APEX_ROOT_URL = 'https://ananyaexpress.in/';
const DB_PATH = path.join(__dirname, 'content-db.json');

async function checkUrl(url) {
  try {
    const res = await fetch(url, { redirect: 'manual' });
    return { url, status: res.status, location: res.headers.get('location') || null };
  } catch (err) {
    return { url, status: 0, error: err.message };
  }
}

async function main() {
  const args = process.argv.slice(2);
  const specificUrls = args.filter(a => a.startsWith('http'));

  console.log(`Checking ${ROBOTS_URL}, ${APEX_ROOT_URL}, and ${SITEMAP_URL}...`);
  const robotsCheck = await checkUrl(ROBOTS_URL);
  console.log('robots.txt:', robotsCheck);

  const apexCheck = await checkUrl(APEX_ROOT_URL);
  console.log('apex root:', apexCheck);

  const smRes = await fetch(SITEMAP_URL);
  console.log('sitemap.xml HTTP status:', smRes.status);
  if (smRes.status !== 200) {
    process.exitCode = 1;
    return;
  }
  const xml = await smRes.text();
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  console.log(`Found ${locs.length} URLs in live sitemap.xml.`);

  let latestBlogUrls = [];
  if (fs.existsSync(DB_PATH)) {
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    latestBlogUrls = Object.values(db.articles || {})
      .filter(a => a.status === 'published')
      .sort((a, b) => (b.publicationDate || '').localeCompare(a.publicationDate || ''))
      .slice(0, 3)
      .map(a => `https://www.ananyaexpress.in/blog/${a.slug}`);
  }

  const targets = specificUrls.length > 0
    ? specificUrls
    : [
        'https://www.ananyaexpress.in/',
        'https://www.ananyaexpress.in/taxi-service-in-ujjain',
        'https://www.ananyaexpress.in/tours-and-travels-in-ujjain',
        'https://www.ananyaexpress.in/car-rental-in-ujjain',
        'https://www.ananyaexpress.in/ujjain-local-sightseeing',
        'https://www.ananyaexpress.in/ujjain-to-indore-taxi',
        'https://www.ananyaexpress.in/ujjain-to-omkareshwar-taxi',
        'https://www.ananyaexpress.in/taxi-service-in-indore',
        'https://www.ananyaexpress.in/tours-and-travels-in-indore',
        'https://www.ananyaexpress.in/car-rental-in-indore',
        'https://www.ananyaexpress.in/indore-to-ujjain-taxi',
        'https://www.ananyaexpress.in/blog',
        ...latestBlogUrls
      ];

  let failures = 0;
  if (apexCheck.status !== 308 || apexCheck.location !== 'https://www.ananyaexpress.in/') {
    failures++;
    console.log(`FAIL [apex redirect] Expected 308 -> https://www.ananyaexpress.in/, got [${apexCheck.status}] -> ${apexCheck.location}`);
  } else {
    console.log(`OK [308] ${APEX_ROOT_URL} -> ${apexCheck.location}`);
  }

  for (const u of targets) {
    const r = await checkUrl(u);
    const ok = r.status === 200;
    if (!ok) failures++;
    console.log(`${ok ? 'OK' : 'FAIL'} [${r.status}] ${r.url}${r.location ? ' -> ' + r.location : ''}`);
  }

  console.log(`Verification complete: ${failures === 0 ? 'ALL PASSED' : `${failures} FAILED`}.`);
  if (failures > 0) process.exitCode = 1;
}

main();
