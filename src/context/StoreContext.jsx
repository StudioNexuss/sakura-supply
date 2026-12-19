import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BUSINESS_INFO } from '../data/business';
import { REVIEWS } from '../data/reviews';

const StoreContext = createContext(null);

// All data lives in ./data/*.json, fetched with RELATIVE paths so the site works on
// GitHub Pages, Cloudflare Pages, Netlify, Vercel or a custom domain without changes.
async function loadJSON(file) {
  const res = await fetch(`./data/${file}?v=${Math.floor(Date.now() / 600000)}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return res.json();
}

const fmtDate = (iso) => {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', day: '2-digit', month: '2-digit', year: '2-digit' }).format(new Date(iso));
  } catch { return ''; }
};

export function StoreProvider({ children }) {
  const [catalog, setCatalog] = useState(null);
  const [fx, setFx] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [currency, setCurrencyState] = useState(() => {
    try { return localStorage.getItem('sakura_currency') === 'JPY' ? 'JPY' : 'AUD'; } catch { return 'AUD'; }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [inquiry, setInquiry] = useState(null); // { item, mode: 'wholesale' | 'in_hand' | 'general' }

  useEffect(() => {
    Promise.all([loadJSON('catalog.json'), loadJSON('fx.json').catch(() => null)])
      .then(([c, f]) => { setCatalog(c); setFx(f); })
      .catch((e) => setLoadError(e.message));
  }, []);

  const setCurrency = (c) => {
    setCurrencyState(c);
    try { localStorage.setItem('sakura_currency', c); } catch { /* ignore */ }
  };

  const rate = fx && fx.rate ? Number(fx.rate) : null;
  const effectiveCurrency = currency === 'JPY' && rate ? 'JPY' : 'AUD';

  const formatPrice = (aud, opts = {}) => {
    if (aud === null || aud === undefined || aud === '') return '—';
    const n = Number(aud);
    if (effectiveCurrency === 'JPY') {
      return '¥' + Math.round(n * rate).toLocaleString('en-AU');
    }
    const hasCents = !Number.isInteger(n);
    return (opts.noPrefix ? '$' : 'A$') + n.toLocaleString('en-AU', { minimumFractionDigits: hasCents ? 2 : 0, maximumFractionDigits: 2 });
  };
  // Both currencies, used in inquiry messages so the buyer and seller see the same numbers.
  const formatBoth = (aud) => {
    const n = Number(aud);
    const a = 'A$' + n.toLocaleString('en-AU', { maximumFractionDigits: 2 });
    return rate ? `${a} (≈ ¥${Math.round(n * rate).toLocaleString('en-AU')})` : a;
  };

  const fxLabel = rate ? `1 AUD = ${rate.toFixed(2)} JPY • Updated ${fmtDate(fx.rate_time || fx.fetched_at)}` : 'Live JPY rate unavailable';

  const items = useMemo(() => (catalog?.items || []).filter((i) => i.status !== 'removed'), [catalog]);

  const value = {
    businessInfo: BUSINESS_INFO,
    reviews: REVIEWS,
    catalog, items, fx, loadError,
    currency: effectiveCurrency, setCurrency, rate, fxLabel, formatPrice, formatBoth, fmtDate,
    searchQuery, setSearchQuery,
    inquiry, openInquiry: (item, mode) => setInquiry({ item, mode }), closeInquiry: () => setInquiry(null),
    scrollTo: (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);

export const matchesSearch = (item, q) => {
  const s = (q || '').trim().toLowerCase();
  if (!s) return true;
  return [item.name, item.category, item.set_code, item.region].filter(Boolean).join(' ').toLowerCase().includes(s);
};

// Tier for a wholesale quantity (per item): T1 5–9, T2 10–19, T3 20+
export const tierFor = (qty) => (qty >= 20 ? 't3' : qty >= 10 ? 't2' : 't1');
// Region tabs shown on the site, in order.
export const REGIONS = [
  { id: 'japanese', tab: '🇯🇵 Pokémon Japanese', label: 'Japanese', short: 'Pokémon JP' },
  { id: 'chinese', tab: '🇨🇳 Pokémon Chinese', label: 'Chinese', short: 'Pokémon CN' },
  { id: 'onepiece', tab: '🏴‍☠️ One Piece (JP)', label: 'One Piece Japanese', short: 'One Piece JP' },
];
export const regionLabel = (id) => (REGIONS.find((r) => r.id === id) || {}).label || id;
export const regionShort = (id) => (REGIONS.find((r) => r.id === id) || {}).short || id;
export const TIER_LABELS = { t1: 'Tier 1 (5–9)', t2: 'Tier 2 (10–19)', t3: 'Tier 3 (20+)' };
