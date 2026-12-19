# Sakura Supply

Japanese & Simplified Chinese Pokémon TCG wholesale price list plus Melbourne in-hand stock.
Vite + React + Tailwind, static, host-agnostic (all asset and data paths are relative).

## How it works
- **Data** lives in `data/` at the repo root and is fetched at runtime with relative paths:
  - `data/catalog.json`: every product (region, category, Tier 1/2/3 or flat case price, in-hand price/qty, contents, stock photo, `status`), plus each region's MOQ, shipping tables, policies and how-to-order steps.
  - `data/fx.json`: Wise mid-market AUD→JPY rate used by the header AUD / JPY toggle.
- **Item states** (`status`): `available`, `temporarily_unavailable` (shown greyed out, ordering disabled), `removed` (hidden).
  Set `"pinned_status": "removed"` (or `"temporarily_unavailable"`) on an item to override the daily sync.
- **Ordering**: no cart or checkout. "Order / Inquire" opens a quantity picker that builds a pre-filled WhatsApp or email message.

## Daily sync
`node scripts/sync.mjs` reads the Master Wholesale Price List (Japanese + Chinese tabs, public CSV export),
fetches the Wise AUD→JPY rate, and rewrites `data/catalog.json` + `data/fx.json`
(new products are flagged `needs_enrichment` until a stock photo and exact contents are added with
`node scripts/apply-enrichment.mjs enrich.json`). Pushing to `main` triggers the Pages deploy.

## Local development
```bash
npm install
node scripts/sync.mjs   # refresh data
npm run dev
npm run build           # dist/ (data/ is copied to dist/data)
```

## Hosting elsewhere
The build in `dist/` works unchanged on GitHub Pages, Cloudflare Pages, Netlify, Vercel or a custom domain
(`vite.config.js` uses `base: './'`; no hard-coded hostnames or repo paths).
