const fs = require('fs');
const path = require('path');

const SITEMAP_URL = 'https://www.ananyaexpress.in/sitemap.xml';
const ROBOTS_URL = 'https://www.ananyaexpress.in/robots.txt';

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

  console.log(`Checking ${ROBOTS_URL} and ${SITEMAP_URL}...`);
  const robotsCheck = await checkUrl(ROBOTS_URL);
  console.log('robots.txt:', robotsCheck);

  const smRes = await fetch(SITEMAP_URL);
  console.log('sitemap.xml HTTP status:', smRes.status);
  if (smRes.status !== 200) {
    process.exitCode = 1;
    return;
  }
  const xml = await smRes.text();
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  console.log(`Found ${locs.length} URLs in live sitemap.xml.`);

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
        'https://www.ananyaexpress.in/blog/mahakal-lok-corridor-night-visit-timings-cab-guide',
        'https://www.ananyaexpress.in/blog/ujjain-temple-darshan-timings-dress-code-cab-guide',
        'https://www.ananyaexpress.in/blog/indore-airport-idr-city-outstation-taxi-guide'
      ];

  let failures = 0;
  for (const u of targets) {
    const r = await checkUrl(u);
    const ok = r.status === 200;
    if (!ok) failures++;
    console.log(`${ok ? 'OK' : 'FAIL'} [${r.status}] ${r.url}${r.location ? ' -> ' + r.location : ''}`);
  }

  console.log(`Verification complete: ${targets.length - failures}/${targets.length} returned HTTP 200.`);
  if (failures > 0) process.exitCode = 1;
}

main();
