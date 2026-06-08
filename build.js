#!/usr/bin/env node
/* build.js — syncs the embedded fallback copy of the TSV inside index.html so
 * the site still renders offline / via file:// (Cloudflare always serves the
 * live coach-data.tsv, so this only matters for local disk use).
 *
 * Content lives ONLY in public/coach-data.tsv — this script never invents or
 * edits content, it just copies the current TSV into the <script id="fallback-tsv">
 * block. Run it after editing the TSV:   node build.js
 */
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, 'public');
const TSV = path.join(DIR, 'coach-data.tsv');
const HTML = path.join(DIR, 'index.html');

if (!fs.existsSync(TSV)) {
  console.error('✗ public/coach-data.tsv not found — nothing to embed.');
  process.exit(1);
}

const tsvText = fs.readFileSync(TSV, 'utf8');
let html = fs.readFileSync(HTML, 'utf8');

const re = /(<script id="fallback-tsv"[^>]*>)([\s\S]*?)(<\/script>)/;
if (!re.test(html)) {
  console.error('✗ Could not find the fallback-tsv block in index.html');
  process.exit(1);
}

// `$` is special in String.prototype.replace replacements — escape it.
const safe = tsvText.replace(/\$/g, '$$$$');
html = html.replace(re, (_, open, __, close) => open + '\n' + safe + '\n' + close);
fs.writeFileSync(HTML, html, 'utf8');
console.log('✓ Synced embedded fallback TSV inside index.html');
