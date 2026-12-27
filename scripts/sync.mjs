#!/usr/bin/env node
// Sakura Supply daily sync.
// Reads the Japanese + Chinese tabs of the Master Wholesale Price List (public CSV export),
// fetches Wise's mid-market AUD->JPY rate, and rewrites data/catalog.json + data/fx.json.
// Zero dependencies (Node 18+). Usage: node scripts/sync.mjs [--offline-dir DIR]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data');
const SHEET_ID = '15GllIr2xJ59yYCDlMuR8NSR0L-2XMwvuunJXO0SPiFA';
const TABS = [
  { region: 'japanese', label: 'Japanese', gid: '826218270', prefix: 'jp' },
  { region: 'chinese', label: 'Chinese', gid: '1464915228', prefix: 'cn' },
  { region: 'onepiece', label: 'One Piece', gid: '1323744558', prefix: 'op' },
];
const PAUSE_WORDS = /(paused|sold\s*out|unavailable|n\/?a|tbc|tba|out of stock|no stock|-{1,})/i;

// ---------- helpers ----------
function parseCSV(text) {
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(c => c.trim()));
}
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, ' ').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
const money = s => { if (!s) return null; const m = String(s).replace(/,/g, '').match(/\$?\s*(\d+(?:\.\d+)?)/); return m && /\d/.test(s) && /^\s*\$?\s*[\d,]+(\.\d+)?\s*$/.test(s) ? Number(m[1]) : null; };
const isBlank = r => r.every(c => !c);
const titleCase = s => s.toLowerCase().replace(/\b([a-z])/g, m => m.toUpperCase()).replace(/\bSv\b/, 'SV');
const CATEGORY_NAMES = {
  'MEGA EVOLUTION STANDARD SETS': 'Mega Evolution Standard',
  'MEGA EVOLUTION SPECIAL SETS': 'Mega Evolution Special',
  'SCARLET VIOLET STANDARD SETS': 'Scarlet & Violet Standard',
  'SCARLET VIOLET SPECIAL SETS': 'Scarlet & Violet Special',
  'MISCELLANEOUS ITEMS': 'Misc',
  'GEM PACK': 'Gem Pack',
  '151': 'Collect 151',
  'STANDARD SETS (SLIM ONLY)': 'Standard Sets Slim',
  '30TH': '30th Anniversary',
  'BULK ART RARES (JAPANESE)': 'Bulk Art Rares',
  'ONE PIECE BOOSTER BOXES (OP)': 'Booster Boxes (OP)',
  'EXTRA BOOSTERS (EB)': 'Extra Boosters (EB)',
  'PREMIUM BOOSTERS (PRB)': 'Premium Boosters (PRB)',
};
const catName = raw => {
  const k = raw.toUpperCase().trim();
  if (CATEGORY_NAMES[k]) return CATEGORY_NAMES[k];
  if (k.startsWith('CASES')) return '20-Box Cases';
  return titleCase(raw);
};
const setCode = name => { const m = name.match(/\(([A-Z]{1,3}-?\d+[a-zA-Z]?)\)\s*$/) || name.match(/^((?:OP|EB|PRB|ST)-\d+)\b/); return m ? m[1] : null; };
const cleanName = name => name.replace(/\s+/g, ' ').trim();

async function getText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 SakuraSupplySync' }, redirect: 'follow' });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.text();
}

// ---------- sheet parsing ----------
function parseTab(rows, tab) {
  const meta = { moq: [], last_price_update: null, price_note: null };
  const items = []; const notes = [];
  const intl = { title: null, columns: [], rows: [] };
  const dom = { title: null, columns: [], rows: [] };
  const policies = []; const howToOrder = [];
  const order = [];
  let mode = 'items'; let category = null; let isCaseSection = false; let isBulkSection = false;
  let shipTarget = null;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]; while (r.length < 6) r.push('');
    const [a, b, c, d, e, f] = r;
    const joined = r.join(' ');
    // header meta (first rows)
    for (const cell of [e, f]) {
      if (/^MOQ:/i.test(cell)) meta.moq.push(cell.replace(/^MOQ:\s*/i, '').trim());
      const lu = cell.match(/LAST PRICE UPDATE:\s*([\d/.-]+)/i); if (lu) meta.last_price_update = lu[1];
      if (/ALL PRICES IN AUD/i.test(cell)) meta.price_note = cell;
    }
    if (i < 3 || isBlank(r)) continue;
    if (/^Set Name$/i.test(a)) continue;

    // section switches
    // Shipping tables were removed from the sheet (Dec 27 2026); only treat short headings as table starts.
    if (a.length < 60 && mode !== 'policies' && mode !== 'how' && (/^(FEDEX )?SHIPPING FROM/i.test(a) || /SHIPPING FROM (JAPAN|CHINA)/i.test(a))) { mode = 'ship'; shipTarget = intl; intl.title = a; continue; }
    if (a.length < 60 && mode !== 'policies' && /^AUSPOST SHIPPING/i.test(a)) { mode = 'ship'; shipTarget = dom; dom.title = a; continue; }
    if (/^POLICIES$/i.test(a)) { mode = 'policies'; continue; }
    if (/^HOW TO ORDER$/i.test(a)) { mode = 'how'; continue; }

    if (mode === 'ship') {
      if (/^TOTAL ITEM QUANTITY$/i.test(a)) { shipTarget.columns = [a, b || 'Standard Cost', c || 'Express Cost', d || 'Notes']; continue; }
      shipTarget.rows.push({ quantity: a, standard: b || null, express: c || null, note: d || null });
      continue;
    }
    if (mode === 'policies') { if (a) policies.push(a.replace(/^POLICY:\s*/i, '')); continue; }
    if (mode === 'how') { if (a) howToOrder.push(a.replace(/^\d+\.\s*/, '')); continue; }

    // items mode
    if (!b && !c && !d && /IN HAND PRICE/i.test(e)) { category = catName(a); order.push(category); isCaseSection = false; isBulkSection = false; continue; }
    const restEmpty = !b && !c && !d && !f;
    if (/^Case Name$/i.test(a)) continue;
    if (restEmpty && !e) {
      if (/reach out|please|contact/i.test(a) && a.length > 40) { notes.push({ category, text: a }); continue; }
      category = catName(a); order.push(category); isCaseSection = /^CASES/i.test(a); isBulkSection = /^BULK/i.test(a); continue;
    }

    const name = cleanName(a);
    const t1 = money(b), t2 = money(c), t3 = money(d);
    const inHandPrice = money(e);
    const qtyMatch = String(f).match(/^\s*(\d+)\s*(?:\((.*)\))?/);
    const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
    const qtyNote = qtyMatch && qtyMatch[2] ? qtyMatch[2].trim() : (f && !qtyMatch ? f : null);
    // Jackson, Dec 27 2026 (14:26): B = Price (cost +13%), C = Wholesale (30+ boxes, cost +3%), D blank.
    const price = t1;
    const wholesale = t2;
    const paused = price == null;
    const pausedText = [b, c, d].find(x => x && money(x) == null && PAUSE_WORDS.test(x)) || null;

    items.push({
      id: `${tab.prefix}-${slug(name)}`,
      name,
      region: tab.region,
      category,
      set_code: setCode(name),
      pricing_type: isCaseSection ? 'flat_case' : isBulkSection ? 'flat_bundle' : 'single',
      tiers: null,
      flat_price: price,
      wholesale_price: wholesale,
      supplier_paused: paused,
      supplier_note: pausedText,
      in_hand: { price: inHandPrice, quantity: qty, quantity_note: qtyNote },
    });
  }
  return { meta, items, notes, order: [...new Set(order)], shipping: { international: intl, domestic: dom }, policies, how_to_order: howToOrder };
}

// ---------- contents defaults (used until enrichment fills exact contents) ----------
function defaultContents(it) {
  if (it.pricing_type === 'flat_case') return 'Sealed case of 20 booster boxes';
  if (it.pricing_type === 'flat_bundle') { const n = (it.name.match(/(\d+)\s*Cards/i) || [])[1]; return `${n ? n + ' ' : ''}random Japanese Art Rare (AR) cards`; }
  if (/gift box|display box|premium deck|special box|futuristic box/i.test(it.name)) return 'Sealed collection box (contents as per official product listing)';
  return 'Sealed booster box';
}
function inHandUnit(it) {
  const n = (it.in_hand.quantity_note || '').toLowerCase();
  if (/pack/.test(n)) return 'pack';
  if (/case/.test(n)) return 'case';
  if (it.pricing_type === 'flat_bundle') return 'lot';
  return it.pricing_type === 'flat_case' ? 'case' : 'box';
}

// ---------- main ----------
async function main() {
  const args = process.argv.slice(2);
  const offlineDir = args.includes('--offline-dir') ? args[args.indexOf('--offline-dir') + 1] : null;
  fs.mkdirSync(DATA, { recursive: true });
  const catalogPath = path.join(DATA, 'catalog.json');
  const fxPath = path.join(DATA, 'fx.json');
  const prev = fs.existsSync(catalogPath) ? JSON.parse(fs.readFileSync(catalogPath, 'utf8')) : { items: [] };
  const prevById = new Map((prev.items || []).map(x => [x.id, x]));
  const now = new Date().toISOString();

  const regions = {}; const newItems = []; const seen = new Set(); const items = [];
  const ihPath = path.join(DATA, 'in_hand.json');
  const inHandOverrides = fs.existsSync(ihPath) ? JSON.parse(fs.readFileSync(ihPath, 'utf8')) : null;
  for (const tab of TABS) {
    const csv = offlineDir ? fs.readFileSync(path.join(offlineDir, `g_${tab.gid}.csv`), 'utf8')
      : await getText(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${tab.gid}`);
    if (/^\s*<!DOCTYPE html/i.test(csv)) throw new Error(`${tab.label} tab did not return CSV (sheet sharing changed?)`);
    const parsed = parseTab(parseCSV(csv), tab);
    if (parsed.items.length < 3) throw new Error(`${tab.label} tab parsed only ${parsed.items.length} items; refusing to overwrite catalog`);
    regions[tab.region] = {
      label: tab.label,
      moq: parsed.meta.moq,
      last_price_update: parsed.meta.last_price_update,
      price_note: parsed.meta.price_note,
      category_order: parsed.order,
      category_notes: parsed.notes,
      shipping: parsed.shipping,
      policies: parsed.policies,
      how_to_order: parsed.how_to_order,
    };
    // In-hand stock (Dec 27 2026): Jackson's buy-sheet "In Hand" columns, exported to data/in_hand.json by the
    // Hark daily task (the buy sheet is private). Quantity comes from there; price = master column E, else the client sheet's E.
    const ih = inHandOverrides?.regions?.[tab.region] || {};
    for (const it of parsed.items) {
      const o = ih[it.name];
      if (o) {
        it.in_hand.quantity = Number(o.quantity) || 0;
        it.in_hand.quantity_note = o.quantity_note || null;
        if (it.in_hand.price == null && o.price != null) it.in_hand.price = Number(o.price);
      }
      if (seen.has(it.id)) it.id += '-2';
      seen.add(it.id);
      const old = prevById.get(it.id);
      const pinned = old && old.pinned_status ? old.pinned_status : null; // manual override, e.g. "removed"
      let status = it.supplier_paused ? 'temporarily_unavailable' : 'available';
      if (pinned) status = pinned;
      const unit = inHandUnit(it);
      // Shown in In-Hand when there is stock, or an in-hand price is still set (then greyed out at 0 qty).
      const listed = it.in_hand.quantity > 0 || it.in_hand.price != null;
      const inHandStatus = pinned === 'removed' ? 'removed'
        : (it.in_hand.quantity > 0 && it.in_hand.price != null ? 'available' : 'temporarily_unavailable');
      const merged = {
        id: it.id,
        name: it.name,
        region: it.region,
        category: it.category,
        set_code: it.set_code,
        pricing_type: it.pricing_type,
        tiers: it.tiers,
        flat_price: it.flat_price,
        wholesale_price: it.wholesale_price,
        status,
        ...(pinned ? { pinned_status: pinned } : {}),
        status_reason: status === 'temporarily_unavailable' ? (it.supplier_note || 'Supplier availability paused') : null,
        image: old?.image || null,
        image_source: old?.image_source || null,
        contents: old?.contents || defaultContents(it),
        pack_contents: old?.pack_contents || null,
        in_hand: {
          listed,
          status: listed ? inHandStatus : null,
          price: it.in_hand.price,
          quantity: it.in_hand.quantity,
          unit,
          quantity_note: it.in_hand.quantity_note,
        },
        needs_enrichment: old ? !!old.needs_enrichment && !(old.image && old.contents_verified) : true,
        contents_verified: old?.contents_verified || false,
        first_seen: old?.first_seen || now,
      };
      if (!old) newItems.push(merged.id);
      items.push(merged);
    }
  }
  // Items no longer on the sheet: keep record but mark removed (hidden on site).
  for (const old of prev.items || []) {
    if (!seen.has(old.id)) items.push({ ...old, status: 'removed', status_reason: 'No longer on the price list', in_hand: { ...(old.in_hand || {}), status: old.in_hand?.listed ? 'removed' : null } });
  }

  const catalog = {
    schema: 1,
    currency: 'AUD',
    source: 'Master Wholesale Price List (Google Sheet)',
    synced_at: now,
    regions,
    items,
  };

  // FX
  let fx = fs.existsSync(fxPath) ? JSON.parse(fs.readFileSync(fxPath, 'utf8')) : null;
  try {
    const j = JSON.parse(await getText('https://wise.com/rates/live?source=AUD&target=JPY'));
    if (!(j.value > 10 && j.value < 1000)) throw new Error('implausible rate ' + j.value);
    fx = { base: 'AUD', quote: 'JPY', rate: Number(j.value), provider: 'Wise mid-market', rate_time: new Date(j.time).toISOString(), fetched_at: now };
  } catch (err) {
    console.error('FX fetch failed, keeping previous rate:', err.message);
    if (!fx) throw err;
  }

  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n');
  fs.writeFileSync(fxPath, JSON.stringify(fx, null, 2) + '\n');
  const summary = {
    items: items.filter(x => x.status !== 'removed').length,
    temporarily_unavailable: items.filter(x => x.status === 'temporarily_unavailable').map(x => x.id),
    in_hand: items.filter(x => x.in_hand?.listed && x.status !== 'removed').map(x => `${x.id}: ${x.in_hand.quantity} ${x.in_hand.unit} @ $${x.in_hand.price} (${x.in_hand.status})`),
    new_items: newItems,
    needs_enrichment: items.filter(x => x.needs_enrichment && x.status !== 'removed').map(x => x.id),
    fx: `1 AUD = ${fx.rate} JPY`,
  };
  console.log(JSON.stringify(summary, null, 2));
}
main().catch(e => { console.error(e); process.exit(1); });
