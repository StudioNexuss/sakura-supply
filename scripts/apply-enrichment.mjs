#!/usr/bin/env node
// Merge photo/contents enrichment into data/catalog.json.
// Usage: node scripts/apply-enrichment.mjs enrich.json
// enrich.json: { "<item id>": { "image": "https://...", "image_source": "https://...", "contents": "...", "pack_contents": "..." } }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogPath = path.join(ROOT, 'data', 'catalog.json');
const cat = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const enr = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let n = 0;
for (const it of cat.items) {
  const e = enr[it.id];
  if (!e) continue;
  if (e.image) { it.image = e.image; it.image_source = e.image_source || null; }
  if (e.contents) { it.contents = e.contents; it.contents_verified = true; }
  if (e.pack_contents !== undefined) it.pack_contents = e.pack_contents;
  it.needs_enrichment = !(it.image && it.contents_verified);
  n++;
}
fs.writeFileSync(catalogPath, JSON.stringify(cat, null, 2) + '\n');
console.log(`enriched ${n} items; still missing: ${cat.items.filter(i => i.needs_enrichment && i.status !== 'removed').map(i => i.id).join(', ') || 'none'}`);
