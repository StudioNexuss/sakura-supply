#!/usr/bin/env node
// Sakura Supply daily sync (Dec 27 2026 rewrite).
// Source of prices/stock: data/source.json, exported each morning from Jackson's PRIVATE buy sheet by the Hark task
// (tools/export_buy.py; buy prices are never exported). Region copy (MOQ, policies, how-to-order) is frozen in
// data/region_meta.json; site-only items (AR bulk lots) live in data/static_items.json.
// Also fetches Wise's mid-market AUD->JPY rate. Rewrites data/catalog.json + data/fx.json. Zero dependencies (Node 18+).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data');
const REGIONS = [
  { region: 'japanese', prefix: 'jp' },
  { region: 'chinese', prefix: 'cn' },
  { region: 'onepiece', prefix: 'op' },
  // Site 'Misc' tab (Dec 30 2026): buy-sheet MISC section. Per-pack rows (source region japanese_packs) are sold ONLY in
  // lots of 10 packs; the rest (AR bulk, PSA 10 bulk) are flat-price lots (source region misc).
  { region: 'misc', src: 'japanese_packs', prefix: 'jpp', unit: 'lot', lotSize: 10, legacy: ['japanese_packs'] },
  { region: 'misc', src: 'misc', prefix: 'misc', bundle: true, legacy: ['japanese'] },
];
const MISC_COPY = {
  psa: 'Japanese PSA 10 graded cards, AR (Art Rare) rarity or higher, chosen at random. Flat price per lot.',
};
const readJSON = (f, d = null) => (fs.existsSync(path.join(DATA, f)) ? JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')) : d);
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, ' ').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
const isCase = n => /\d+[- ]box case/i.test(n);
const caseSize = n => { const m = n.match(/(\d+)[- ]box case/i); return m ? Number(m[1]) : null; }; // per-case box count from the sheet name (CN 30th = 12, Dec 29 2026)
const caseName = n => `${n.replace(/\(?\d+[- ]box case\)?/i, ' ').replace(/\s+/g, ' ').trim()} (${caseSize(n)}-Box Case)`;
const key = n => (isCase(n) ? 'case:' : '') + n.toLowerCase().replace(/\(?\d+[- ]box case\)?/g, ' ').replace(/\bslim\b|\bvol\.?\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const setCode = name => { const m = name.match(/\(([A-Z]{1,3}-?\d+[a-zA-Z]?)\)/); return m ? m[1] : null; };

function defaultCategory(region, name) {
  if (region === 'misc') return /booster pack$/i.test(name) ? 'Japanese Booster Packs (Lots of 10)' : /psa/i.test(name) ? 'PSA 10 Bulk' : /art rare|\bar\b/i.test(name) ? 'Art Rare Bulk' : 'Other';
  if (isCase(name)) return 'Booster Box Cases';
  if (region === 'onepiece') return /\(EB-/.test(name) ? 'Extra Boosters (EB)' : /\(PRB-/.test(name) ? 'Premium Boosters (PRB)' : 'Booster Boxes (OP)';
  if (region === 'chinese') return /slim|jumbo/i.test(name) && /151/.test(name) ? 'Collect 151' : /slim/i.test(name) ? 'Standard Sets Slim' : /gem pack/i.test(name) ? 'Gem Pack' : /30th/i.test(name) ? '30th Anniversary' : 'Misc';
  return 'Misc';
}
function defaultContents(it) {
  if (/psa 10/i.test(it.name)) { const n = (it.name.match(/lot of (\d+)/i) || [])[1]; return `${n ? `Lot of ${n} ` : ''}${MISC_COPY.psa}`; }
  if (it.pricing_type === 'flat_bundle') { const n = (it.name.match(/(\d+) cards/i) || [])[1]; return `${n || ''} random Japanese Art Rare (AR) cards, assorted Pokémon and sets`.trim(); }
  if (it.unit === 'lot') return `Lot of 10 sealed booster packs${/searched/i.test(it.name) ? ' (searched)' : ' (unsearched)'}`;
  if (it.pricing_type === 'flat_case') return `Sealed case of ${it.case_size || 20} booster boxes`;
  if (/gift box|display box|premium deck|special box|futuristic box|deck set|figure|coin set/i.test(it.name)) return 'Sealed collection box (contents as per official product listing)';
  return 'Sealed booster box';
}
async function getText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 SakuraSupplySync' }, redirect: 'follow' });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.text();
}

async function main() {
  const source = readJSON('source.json');
  if (!source?.regions) throw new Error('data/source.json missing (run tools/export_buy.py first)');
  const meta = readJSON('region_meta.json', {});
  const staticItems = readJSON('static_items.json', { items: [] }).items;
  const hidden = new Set(readJSON('hidden.json', { ids: [] }).ids);
  const prev = readJSON('catalog.json', { items: [] });
  const now = new Date().toISOString();
  const prevByKey = new Map(); const prevById = new Map();
  for (const x of prev.items || []) { prevById.set(x.id, x); prevByKey.set(`${x.region}|${key(x.name)}`, x); }

  const items = []; const seen = new Set(); const newItems = []; const regions = {};
  for (const { region, src, prefix, unit, lotSize, bundle, legacy = [] } of REGIONS) {
    const rows = (source.regions[src || region] || []).filter(r => !/\(searched\)/i.test(r.name)); // never sell searched packs (Jackson, Dec 27 2026)
    if (rows.length < (src ? 2 : 3)) throw new Error(`${src || region}: only ${rows.length} rows in source.json; refusing to overwrite catalog`);
    regions[region] = { ...(meta[region] || { label: region, moq: [], category_order: [], category_notes: [], policies: [], how_to_order: [] }), last_price_update: source.last_price_update || meta[region]?.last_price_update || null };
    for (const r of rows) {
      const old = [region, ...legacy].map(g => prevByKey.get(`${g}|${key(r.name)}`)).find(Boolean);
      const name = isCase(r.name) && !(old && caseSize(old.name) === caseSize(r.name)) ? caseName(r.name) : (old?.name || r.name.trim());
      let id = old?.id || `${prefix}-${slug(name)}`;
      if (seen.has(id)) id += '-2';
      seen.add(id);
      const caseItem = isCase(r.name);
      const pinned = old?.pinned_status || null;
      const oos = !!r.out_of_stock; // sheet Status 'Out of Stock' (site-only): keep listed, greyed, not orderable
      let status = r.no_stock || oos ? 'temporarily_unavailable' : 'available';
      if (pinned) status = pinned;
      if (hidden.has(id)) status = 'removed';
      const q = Number(r.in_hand_qty) || 0;
      // In Hand for pack rows always counts LOTS of 10 (Jackson, Dec 30 2026); bulk lots count lots.
      const ihUnit = lotSize || bundle ? 'lot' : /pack/i.test(r.in_hand_note || '') ? 'pack' : caseItem ? 'case' : 'box';
      const listed = q > 0;
      const it = {
        id, name, region, unit: unit || (bundle ? 'bundle' : caseItem ? 'case' : 'box'),
        category: caseItem ? 'Booster Box Cases' : region === 'misc' ? defaultCategory(region, r.name) : (old?.category || defaultCategory(region, r.name)),
        set_code: bundle ? null : (old?.set_code || setCode(name)),
        pricing_type: bundle ? 'flat_bundle' : caseItem ? 'flat_case' : 'single',
        ...(caseItem ? { case_size: caseSize(r.name) } : {}),
        tiers: null,
        flat_price: r.no_stock || r.price == null ? null : Math.round(r.price * (lotSize || 1) * 100) / 100,
        wholesale_price: r.no_stock || r.wholesale == null ? null : Math.round(r.wholesale * (lotSize || 1) * 100) / 100,
        ...(lotSize ? { lot_size: lotSize, per_pack_price: r.no_stock ? null : r.price, per_pack_wholesale: r.no_stock ? null : r.wholesale } : {}),
        status,
        ...(pinned ? { pinned_status: pinned } : {}),
        ...(oos ? { out_of_stock: true } : {}),
        status_reason: status === 'temporarily_unavailable' ? (oos ? 'Out of stock' : 'No supplier stock right now') : null,
        image: old?.image || (/psa 10/i.test(r.name) ? './images/psa10-bulk.jpg' : null),
        image_source: old?.image_source || (/psa 10/i.test(r.name) ? 'PSA 10 Art Rare slab photo (example, repo-hosted)' : null),
        contents: null,
        pack_contents: old?.pack_contents || null,
        in_hand: {
          listed,
          status: listed ? (pinned === 'removed' ? 'removed' : r.in_hand_price != null ? 'available' : 'temporarily_unavailable') : null,
          price: r.in_hand_price ?? null,
          quantity: q,
          unit: ihUnit,
          quantity_note: r.in_hand_note || null,
          ...(lotSize ? { lot_size: lotSize } : {}),
        },
        needs_enrichment: bundle ? false : old ? !!old.needs_enrichment && !(old.image && old.contents_verified) : true,
        contents_verified: bundle ? true : (old?.contents_verified || false),
        first_seen: old?.first_seen || now,
      };
      it.contents = old?.contents && !(bundle && /psa/i.test(r.name)) && !(caseItem && /\b\d+ booster boxes/.test(old.contents) && !old.contents.includes(`${it.case_size} booster boxes`)) ? old.contents : defaultContents(it);
      if (!old) newItems.push(id);
      items.push(it);
    }
  }
  for (const s of staticItems) { if (!seen.has(s.id) && !items.some(x => x.name === s.name)) { seen.add(s.id); items.push({ ...(prevById.get(s.id) || {}), ...s, status: s.pinned_status || 'available' }); } }
  for (const old of prev.items || []) {
    if (!seen.has(old.id)) items.push({ ...old, status: 'removed', status_reason: 'No longer on the price list', in_hand: { ...(old.in_hand || {}), listed: false, status: null } });
  }

  // Wise mid-market AUD -> JPY/USD/CAD/GBP/EUR (Jackson, Dec 31 2026: site shows AUD, USD, CAD, GBP, EUR, JPY).
  // Keeps top-level rate (JPY) for back-compat; a failed fetch keeps that currency's previous rate.
  const prevFx = readJSON('fx.json') || {};
  const PLAUSIBLE = { JPY: [10, 1000], USD: [0.2, 2], CAD: [0.3, 3], GBP: [0.2, 2], EUR: [0.2, 2] };
  const rates = { ...(prevFx.rates || {}), ...(prevFx.rate && !(prevFx.rates || {}).JPY ? { JPY: prevFx.rate } : {}) };
  let rateTime = prevFx.rate_time || null; let gotAny = false;
  for (const [cur, [lo, hi]] of Object.entries(PLAUSIBLE)) {
    try {
      const j = JSON.parse(await getText(`https://wise.com/rates/live?source=AUD&target=${cur}`));
      if (!(j.value > lo && j.value < hi)) throw new Error('implausible rate ' + j.value);
      rates[cur] = Number(j.value); rateTime = new Date(j.time).toISOString(); gotAny = true;
    } catch (err) { console.error(`FX ${cur} fetch failed, keeping previous rate:`, err.message); }
  }
  if (!rates.JPY) throw new Error('no JPY rate available');
  const fx = { base: 'AUD', quote: 'JPY', rate: rates.JPY, rates, provider: 'Wise mid-market', rate_time: rateTime, fetched_at: gotAny ? now : (prevFx.fetched_at || now) };
  const catalog = { schema: 2, currency: 'AUD', source: "Jackson's buy sheet (prices exported without buy cost)", synced_at: now, regions, items };
  fs.writeFileSync(path.join(DATA, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
  fs.writeFileSync(path.join(DATA, 'fx.json'), JSON.stringify(fx, null, 2) + '\n');
  const live = items.filter(x => x.status !== 'removed');
  console.log(JSON.stringify({
    items: live.length,
    temporarily_unavailable: live.filter(x => x.status === 'temporarily_unavailable').map(x => x.id),
    in_hand: live.filter(x => x.in_hand?.listed).map(x => `${x.id}: ${x.in_hand.quantity} ${x.in_hand.unit} @ $${x.in_hand.price} (${x.in_hand.status})`),
    new_items: newItems,
    removed: items.filter(x => x.status === 'removed').map(x => x.id),
    needs_enrichment: live.filter(x => x.needs_enrichment).map(x => x.id),
    hidden: [...hidden].length,
    fx: Object.entries(fx.rates).map(([k, v]) => `${k} ${v}`).join(', '),
  }, null, 2));
}
main().catch(e => { console.error(e); process.exit(1); });
