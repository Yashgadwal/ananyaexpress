const fs = require('fs');
const path = require('path');
const { publishBatch } = require('./publish-engine');

const inputFile = process.argv[2];
if (!inputFile) {
  console.error('Usage: node publish-from-file.js <path-to-articles.json>');
  process.exit(1);
}

const resolved = path.resolve(inputFile);
const articles = JSON.parse(fs.readFileSync(resolved, 'utf8'));
const result = publishBatch(articles, { minWords: 1000, maxWords: 2200 });
console.log(JSON.stringify(result, null, 2));
if (result.drafts.length > 0 && result.published.length === 0) {
  process.exitCode = 2;
}
