import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BUSINESS_INFO } from '../data/business';
import { REVIEWS } from '../data/reviews';

const StoreContext = createContext(null);

// Display currencies. Prices are set in AUD; others are converted at Wise's daily mid-market rate (data/fx.json).
export const CURRENCIES = [
  { code: 'AUD', symbol: 'A$', locale: 'en-AU', name: 'Australian dollar' },
  { code: 'USD', symbol: 'US$', locale: 'en-US', name: 'US dollar' },
  { code: 'CAD', symbol: 'C$', locale: 'en-CA', name: 'Canadian dollar' },
  { code: 'GBP', symbol: '£', locale: 'en-GB', name: 'British pound' },
  { code: 'EUR', symbol: '€', locale: 'en-IE', name: 'Euro' },
  { code: 'JPY', symbol: '¥', locale: 'ja-JP', name: 'Japanese yen' },
];
const CODES = CURRENCIES.map((c) => c.code);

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
    try { const c = localStorage.getItem('sakura_currency'); return CODES.includes(c) ? c : 'AUD'; } catch { return 'AUD'; }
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

  // fx.rates = { JPY, USD, CAD, GBP, EUR } per 1 AUD; older fx.json had only rate (JPY).
  const rates = useMemo(() => {
    const r = { ...(fx?.rates || {}) };
    if (!r.JPY && fx?.rate) r.JPY = Number(fx.rate);
    return r;
  }, [fx]);
  const rate = rates.JPY || null;
  const effectiveCurrency = currency !== 'AUD' && rates[currency] ? currency : 'AUD';
  const cur = CURRENCIES.find((c) => c.code === effectiveCurrency);

  const fmtIn = (code, aud, opts = {}) => {
    const c = CURRENCIES.find((x) => x.code === code);
    const n = Number(aud) * (code === 'AUD' ? 1 : rates[code]);
    if (code === 'JPY') return '¥' + Math.round(n).toLocaleString('en-AU');
    const cents = code === 'AUD' ? (opts.cents || !Number.isInteger(n)) : !!opts.cents;
    const v = cents ? n : Math.round(n);
    const sym = code === 'AUD' && opts.noPrefix ? '$' : c.symbol;
    return sym + v.toLocaleString(c.locale, { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  };

  const formatPrice = (aud, opts = {}) => {
    if (aud === null || aud === undefined || aud === '') return '—';
    return fmtIn(effectiveCurrency, aud, opts);
  };
  // Used in inquiry messages: always the AUD price, plus the buyer's chosen currency (JPY when viewing in AUD).
  const formatBoth = (aud) => {
    const a = fmtIn('AUD', aud);
    const other = effectiveCurrency !== 'AUD' ? effectiveCurrency : rate ? 'JPY' : null;
    return other ? `${a} (≈ ${fmtIn(other, aud, { cents: other !== 'JPY' })})` : a;
  };

  const fxLabel = effectiveCurrency !== 'AUD'
    ? `1 AUD = ${effectiveCurrency === 'JPY' ? rates.JPY.toFixed(2) : rates[effectiveCurrency].toFixed(4)} ${effectiveCurrency} • Updated ${fmtDate(fx.rate_time || fx.fetched_at)}`
    : rate ? `Prices in AUD • Exchange rates updated ${fmtDate(fx.rate_time || fx.fetched_at)}` : 'Live exchange rates unavailable';

  const items = useMemo(() => (catalog?.items || []).filter((i) => i.status !== 'removed'), [catalog]);

  const value = {
    businessInfo: BUSINESS_INFO,
    reviews: REVIEWS,
    catalog, items, fx, loadError,
    currency: effectiveCurrency, currencyInfo: cur, currencies: CURRENCIES, rates, setCurrency, rate, fxLabel, formatPrice, formatBoth, fmtDate,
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

// Region tabs shown on the site, in order.
export const REGIONS = [
  { id: 'japanese', tab: '🇯🇵 Pokémon Japanese', label: 'Japanese', short: 'Pokémon JP' },
  { id: 'chinese', tab: '🇨🇳 Pokémon Chinese', label: 'Chinese', short: 'Pokémon CN' },
  { id: 'onepiece', tab: '🏴‍☠️ One Piece (JP)', label: 'One Piece Japanese', short: 'One Piece JP' },
  { id: 'misc', tab: '🎴 Misc', label: 'Misc', short: 'Misc' },
];
export const regionLabel = (id) => (REGIONS.find((r) => r.id === id) || {}).label || id;
export const regionShort = (id) => (REGIONS.find((r) => r.id === id) || {}).short || id;
