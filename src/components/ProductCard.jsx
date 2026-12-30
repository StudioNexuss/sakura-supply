import React from 'react';
import { useStore, regionShort } from '../context/StoreContext';
import { CherryBlossomTreeIcon } from './Header';
import { Check, Clock, MessageCircle, Package } from 'lucide-react';

export function ProductImage({ item, className = '' }) {
  const [failed, setFailed] = React.useState(false);
  if (!item.image || failed) {
    return (
      <div className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#181822] to-[#0f0f14] ${className}`}>
        <CherryBlossomTreeIcon className="w-12 h-12 opacity-60" />
        <span className="text-[10px] uppercase tracking-widest text-sakura-400/60 font-bold">{item.set_code || regionShort(item.region)}</span>
      </div>
    );
  }
  return (
    <img
      src={item.image}
      alt={item.name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-500 ${className}`}
      loading="lazy"
    />
  );
}

function UnavailableOverlay({ label = 'Temporarily Unavailable' }) {
  return (
    <div className="absolute inset-0 bg-[#09090b]/55 flex items-center justify-center">
      <span className="px-3 py-1.5 text-[10px] font-black rounded-lg bg-zinc-900/95 text-zinc-300 border border-zinc-600/60 shadow-md uppercase tracking-wider flex items-center gap-1.5">
        <Clock className="w-3 h-3" />
        {label}
      </span>
    </div>
  );
}

// Wholesale card: MOQ + Price and Wholesale (30+ boxes) price
export function WholesaleCard({ item }) {
  const { formatPrice, openInquiry } = useStore();
  const unavailable = item.status === 'temporarily_unavailable';
  const isBundle = item.pricing_type === 'flat_bundle';
  const isPack = item.unit === 'lot';
  const pf = (v) => formatPrice(v, isPack ? { cents: true } : {});
  const isCase = item.pricing_type === 'flat_case' || isBundle;

  return (
    <div
      className={`group bg-[#111118] rounded-3xl border border-sakura-900/40 shadow-md transition-all flex flex-col overflow-hidden ${
        unavailable ? 'opacity-70' : 'hover:shadow-xl hover:border-sakura-500/60'
      }`}
    >
      <div className={`relative aspect-[4/3] w-full bg-[#181822] overflow-hidden ${unavailable ? 'grayscale' : ''}`}>
        <ProductImage item={item} />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {!unavailable && (
            <span className="px-2.5 py-1 text-[10px] font-black rounded-lg bg-sakura-600 text-white shadow-md uppercase tracking-wider flex items-center gap-1">
              <Check className="w-3 h-3" />
              {isBundle ? 'Bulk Lot' : isCase ? `${item.case_size || 20}-Box Case` : isPack ? 'Lot of 10 Packs' : 'Wholesale'}
            </span>
          )}
        </div>
        {unavailable && <UnavailableOverlay label={item.out_of_stock ? 'Out of Stock' : undefined} />}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-sakura-400 mb-2 gap-2">
            <span className="font-semibold text-sakura-400 truncate">{item.category}</span>
            <span className="bg-[#181824] px-2 py-0.5 rounded text-[10px] font-medium text-sakura-300 border border-sakura-900/40 shrink-0">
              {regionShort(item.region)}
            </span>
          </div>
          <h3 className="font-bold text-white text-sm sm:text-base group-hover:text-sakura-300 transition-colors line-clamp-2 leading-snug">
            {item.name}
          </h3>
          {item.contents && <p className="text-xs text-sakura-200/70 mt-2 line-clamp-2 leading-relaxed">{item.contents}</p>}
        </div>

        <div className="mt-4 pt-4 border-t border-sakura-900/30">
          {!isCase && <div className="text-[10px] font-bold text-sakura-400/80 uppercase tracking-wider mb-2">{isPack ? 'Sold in lots of 10 packs only' : 'MOQ: 5 boxes total'}</div>}
          <div className="grid grid-cols-2 gap-1.5">
            <div className="bg-[#171722] rounded-xl border border-sakura-950/40 px-2 py-2 text-center">
              <div className="text-[9px] font-bold uppercase tracking-wide text-sakura-400/80 leading-tight">{isBundle ? 'Price / lot' : isCase ? 'Price / case' : isPack ? 'Price / lot of 10 packs' : 'Price / box'}</div>
              <div className="text-base sm:text-lg font-black text-white mt-0.5 tabular-nums">{pf(item.flat_price)}</div>
            </div>
            <div className="bg-[#171722] rounded-xl border border-sakura-950/40 px-2 py-2 text-center">
              <div className="text-[9px] font-bold uppercase tracking-wide text-sakura-400/80 leading-tight">{isPack ? 'Wholesale / lot of 10' : 'Wholesale (30+ boxes)'}</div>
              <div className="text-base sm:text-lg font-black text-sakura-300 mt-0.5 tabular-nums">{item.wholesale_price != null ? pf(item.wholesale_price) : '—'}</div>
            </div>
          </div>

          <button
            disabled={unavailable}
            onClick={() => openInquiry(item, 'wholesale')}
            className={`mt-4 w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-colors border ${
              unavailable
                ? 'bg-zinc-900 text-zinc-500 border-zinc-800 cursor-not-allowed'
                : 'bg-sakura-600/30 group-hover:bg-sakura-600 text-sakura-200 group-hover:text-white border-sakura-500/40'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {unavailable ? (item.out_of_stock ? 'Out of Stock' : 'Unavailable') : 'Order / Inquire'}
          </button>
        </div>
      </div>
    </div>
  );
}

// In-hand card: quantity, unit price, exact contents
export function InHandCard({ item }) {
  const { formatPrice, openInquiry } = useStore();
  const ih = item.in_hand;
  const unavailable = ih.status !== 'available';
  const lotText = (n) => `${n} lot${n === 1 ? '' : 's'}${ih.lot_size ? ` of ${ih.lot_size}` : ''}`;
  const unitLabel = ih.unit === 'lot' ? (ih.lot_size ? `Booster packs (lots of ${ih.lot_size})` : 'Bulk lot') : ih.unit === 'pack' ? 'Individual booster pack' : ih.unit === 'case' ? 'Sealed case' : 'Sealed booster box';
  const included = ih.unit === 'pack' ? (item.pack_contents || '1 booster pack') : item.contents;

  return (
    <div className={`group bg-[#111118] rounded-3xl border border-sakura-900/40 shadow-md transition-all flex flex-col overflow-hidden ${unavailable ? 'opacity-70' : 'hover:shadow-xl hover:border-sakura-500/60'}`}>
      <div className={`relative aspect-[4/3] w-full bg-[#181822] overflow-hidden ${unavailable ? 'grayscale' : ''}`}>
        <ProductImage item={item} />
        <div className="absolute top-3 left-3">
          {!unavailable && (
            <span className="px-2.5 py-1 text-[10px] font-black rounded-lg bg-sakura-600 text-white shadow-md uppercase tracking-wider flex items-center gap-1">
              <Check className="w-3 h-3" />
              In Hand ({ih.unit === 'lot' ? lotText(ih.quantity) : ih.quantity})
            </span>
          )}
        </div>
        {unavailable && <UnavailableOverlay />}
      </div>
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-sakura-400 mb-2 gap-2">
            <span className="font-semibold text-sakura-400 truncate">{unitLabel}</span>
            <span className="bg-[#181824] px-2 py-0.5 rounded text-[10px] font-medium text-sakura-300 border border-sakura-900/40 shrink-0">{regionShort(item.region)}</span>
          </div>
          <h3 className="font-bold text-white text-sm sm:text-base leading-snug line-clamp-2">{item.name}</h3>
          <div className="mt-3 text-xs text-sakura-200/80 flex items-start gap-1.5">
            <Package className="w-3.5 h-3.5 text-sakura-400 shrink-0 mt-0.5" />
            <span><strong className="text-sakura-100">Included:</strong> {included}</span>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-sakura-900/30 flex items-end justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold text-sakura-400/80 uppercase tracking-wider">Price per {ih.unit === 'lot' && ih.lot_size ? `lot of ${ih.lot_size}` : ih.unit}</div>
            <div className="text-xl font-black text-white tabular-nums">{formatPrice(ih.price, ih.unit === 'pack' ? { cents: true } : {})}</div>
            <div className="text-[11px] text-sakura-300/80 mt-0.5 font-medium">Qty available: <strong className="text-white">{ih.unit === 'lot' ? lotText(ih.quantity) : ih.quantity}</strong></div>
          </div>
          <button
            disabled={unavailable}
            onClick={() => openInquiry(item, 'in_hand')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-colors border ${
              unavailable ? 'bg-zinc-900 text-zinc-500 border-zinc-800 cursor-not-allowed' : 'bg-sakura-600 hover:bg-sakura-500 text-white border-sakura-500/40'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {unavailable ? 'Unavailable' : 'Order / Inquire'}
          </button>
        </div>
      </div>
    </div>
  );
}
