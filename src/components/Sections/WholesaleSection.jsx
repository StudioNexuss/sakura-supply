import React, { useMemo, useState } from 'react';
import { useStore, matchesSearch, REGIONS, regionLabel } from '../../context/StoreContext';
import { WholesaleCard } from '../ProductCard';
import { Boxes, Search, X, MessageCircle, Info } from 'lucide-react';

export function RegionTabs({ region, setRegion, counts }) {
  const { catalog } = useStore();
  const tabs = REGIONS.filter((r) => !catalog || catalog.regions?.[r.id]);
  return (
    <div className="flex items-center gap-1.5 bg-[#171722] p-1 rounded-2xl self-start border border-sakura-950/40 flex-wrap">
      {tabs.map(({ id, tab: label }) => (
        <button
          key={id}
          onClick={() => setRegion(id)}
          className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all ${region === id ? 'bg-sakura-600 text-white shadow-xs' : 'text-sakura-300/80 hover:text-white'}`}
        >
          {label}{counts ? ` (${counts[id] || 0})` : ''}
        </button>
      ))}
    </div>
  );
}

export default function WholesaleSection() {
  const { catalog, items, searchQuery, setSearchQuery, openInquiry, loadError } = useStore();
  const [region, setRegion] = useState('japanese');
  const [category, setCategory] = useState('all');

  const regionMeta = catalog?.regions?.[region];
  const counts = useMemo(() => Object.fromEntries(REGIONS.map((r) => [r.id, items.filter((i) => i.region === r.id).length])), [items]);

  const regionItems = items.filter((i) => i.region === region && matchesSearch(i, searchQuery));
  const categories = (regionMeta?.category_order || []).filter(
    (c) => regionItems.some((i) => i.category === c) || (regionMeta?.category_notes || []).some((n) => n.category === c && !searchQuery)
  );
  const shown = category === 'all' ? categories : categories.filter((c) => c === category);

  return (
    <section id="wholesale" className="py-12 bg-[#09090b] border-b border-sakura-900/40 scroll-mt-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sakura-400 mb-1">
              <Boxes className="w-3.5 h-3.5" />
              Wholesale Import Pricing
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Wholesale Price List</h2>
            <p className="text-sakura-300/70 text-xs sm:text-sm mt-1">
              Price per item, plus a Wholesale price for approved clients ordering 30+ boxes. All prices in AUD; shipping, fees and taxes not included{regionMeta?.last_price_update ? ` • Last price update ${regionMeta.last_price_update}` : ''}.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 bg-[#12121a] border border-sakura-500/30 px-4 py-2 rounded-2xl text-xs">
            <span className="font-black text-white">{region === 'misc' ? 'Packs in lots of 10 • bulk lots flat price' : 'MOQ: 5 boxes total'}</span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-[#101016] border border-sakura-900/40 rounded-3xl p-4 mb-8 shadow-sm space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <RegionTabs region={region} setRegion={(r) => { setRegion(r); setCategory('all'); }} counts={counts} />
            <div className="flex items-center bg-[#12121a] border border-sakura-500/30 rounded-full px-3 py-1.5 focus-within:border-sakura-400 lg:w-72">
              <Search className="w-4 h-4 text-sakura-400 shrink-0 mr-2.5" />
              <input
                type="text"
                placeholder="Search sets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sakura-100 placeholder-sakura-400/50 text-xs sm:text-sm focus:outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-sakura-400 hover:text-white p-0.5" title="Clear search"><X className="w-3.5 h-3.5" /></button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['all', ...categories].map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1 text-[11px] font-bold rounded-full border transition-all ${
                  category === c ? 'bg-sakura-950 text-white border-sakura-500/50' : 'bg-[#14141e] text-sakura-300/80 border-sakura-900/50 hover:text-white'
                }`}
              >
                {c === 'all' ? 'All categories' : c}
              </button>
            ))}
          </div>
        </div>

        {!catalog && !loadError && <div className="text-center text-sakura-300/70 text-sm py-12">Loading price list…</div>}
        {loadError && <div className="text-center text-rose-300 text-sm py-12">Price list could not be loaded. Please message us on WhatsApp for current pricing.</div>}
        {catalog && shown.length === 0 && (
          <div className="bg-[#101016] rounded-3xl border border-sakura-900/40 p-12 text-center text-sm text-sakura-300/70">No sets match your search.</div>
        )}

        <div className="space-y-10">
          {shown.map((cat) => {
            const catItems = regionItems.filter((i) => i.category === cat);
            const notes = (regionMeta?.category_notes || []).filter((n) => n.category === cat);
            return (
              <div key={cat}>
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">{cat}</h3>
                  <span className="h-px flex-1 bg-sakura-900/40" />
                  {catItems.length > 0 && <span className="text-xs text-sakura-400/70">{catItems.length} items</span>}
                </div>
                {notes.map((n, idx) => (
                  <div key={idx} className="mb-4 bg-[#101016] border border-sakura-900/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs sm:text-sm text-sakura-200/80 flex items-start gap-2"><Info className="w-4 h-4 text-sakura-400 shrink-0 mt-0.5" />{n.text}</p>
                    <button
                      onClick={() => openInquiry({ id: `${region}-${cat}`, name: `${cat} (${regionLabel(region)})`, region, category: cat, pricing_type: 'quote' }, 'quote')}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs bg-sakura-600/30 hover:bg-sakura-600 text-sakura-200 hover:text-white border border-sakura-500/40"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Request a quote
                    </button>
                  </div>
                ))}
                {catItems.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {catItems.map((item) => <WholesaleCard key={item.id} item={item} />)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
