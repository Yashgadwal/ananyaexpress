const fs = require('fs');
const path = require('path');
const { renderLocationPage } = require('./location-template');
const ujjainPages = require('./location-pages-ujjain');
const indorePages = require('./location-pages-indore');

const ROOT = path.resolve(__dirname, '..');
const allPages = [...ujjainPages, ...indorePages];

for (const page of allPages) {
  const html = renderLocationPage(page);
  const outPath = path.join(ROOT, `${page.slug}.html`);
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Generated ${page.slug}.html (${html.length} bytes)`);
}

console.log(`Total location landing pages generated: ${allPages.length}`);
