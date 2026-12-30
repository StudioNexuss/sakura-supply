import React, { useEffect, useState } from 'react';
import { useStore, regionLabel as labelFor } from '../context/StoreContext';
import { ProductImage } from './ProductCard';
import { X, Minus, Plus, MessageCircle, Mail, Copy, Check } from 'lucide-react';

export default function OrderModal() {
  const { inquiry, closeInquiry, formatPrice, formatBoth, businessInfo } = useStore();
  const item = inquiry?.item;
  const mode = inquiry?.mode;
  const isBundle = item?.pricing_type === 'flat_bundle';
  const isCase = item?.pricing_type === 'flat_case' || isBundle;
  const isQuote = mode === 'quote';
  const isPack = item?.unit === 'lot' && mode === 'wholesale';
  const step = 1;
  const minQty = 1;
  const pf = (v) => formatPrice(v, item?.unit === 'lot' || (mode === 'in_hand' && item?.in_hand?.unit === 'pack') ? { cents: true } : {});
  const maxQty = mode === 'in_hand' ? Math.max(1, Number(item?.in_hand?.quantity || 1)) : 999;
  const [qty, setQty] = useState(minQty);
  const [copied, setCopied] = useState(false);
  const [useWholesale, setUseWholesale] = useState(false);

  useEffect(() => { setQty(minQty); setCopied(false); setUseWholesale(false); }, [item?.id, mode]); // eslint-disable-line
  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeInquiry();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, closeInquiry]);

  if (!item) return null;

  const clamp = (n) => Math.min(maxQty, Math.max(minQty, Number.isFinite(n) ? n : minQty));
  const unitWord = mode === 'in_hand' ? item.in_hand.unit : isBundle ? 'lot' : isCase ? 'case' : item.unit === 'lot' ? 'lot' : 'box';
  const plural = (n) => `${n} ${unitWord}${n === 1 ? '' : unitWord === 'box' ? 'es' : 's'}${isPack ? ` of 10 packs (${n * 10} packs)` : ''}`;

  let unitPrice = null;
  if (mode === 'in_hand') unitPrice = item.in_hand.price;
  const wholesaleEligible = mode === 'wholesale' && item.wholesale_price != null && qty >= 30;
  const wholesaleApplied = wholesaleEligible && useWholesale;
  if (mode === 'wholesale') unitPrice = wholesaleApplied ? item.wholesale_price : item.flat_price;
  const subtotal = unitPrice != null ? unitPrice * qty : null;

  const regionLabel = labelFor(item.region);
  const kind = mode === 'in_hand' ? 'In-hand stock (Melbourne)' : isQuote ? 'Wholesale quote request' : isBundle ? `${regionLabel} wholesale • bulk lot` : isCase ? `${regionLabel} wholesale • ${item.case_size || 20}-box case` : `${regionLabel} wholesale`;
  const lines = [
    `Hi Sakura Supply! I'd like to ${isQuote ? 'request a quote' : 'order'}:`,
    '',
    `• Item: ${item.name}`,
    `• Type: ${kind}`,
    isQuote ? '• Sets / quantities: (please list)' : `• Quantity: ${plural(qty)}${wholesaleApplied ? ' (wholesale client, 30+ boxes)' : ''}`,
  ];
  if (unitPrice != null) lines.push(`• Unit price: ${formatBoth(unitPrice)}`, `• Est. subtotal: ${formatBoth(subtotal)} (excl. shipping, fees & taxes${mode === 'in_hand' ? '' : ', and import deposit'})`);
  lines.push('', 'I have read the policies. Please confirm availability and total.');
  const message = lines.join('\n');
  const waHref = `https://wa.me/${businessInfo.whatsappDigits}?text=${encodeURIComponent(message)}`;
  const mailHref = `mailto:${businessInfo.email}?subject=${encodeURIComponent(`Order / Inquiry: ${item.name}${isQuote ? '' : ` x${qty}`}`)}&body=${encodeURIComponent(message)}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label="Order or inquire">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeInquiry} />
      <div className="relative w-full sm:max-w-lg bg-[#0e0e14] border border-sakura-500/30 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-sakura-900/40">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-sakura-400">{kind}</p>
            <h3 className="text-white font-extrabold text-base">Order / Inquire</h3>
          </div>
          <button onClick={closeInquiry} className="p-1.5 rounded-lg text-sakura-400 hover:text-white hover:bg-sakura-950" aria-label="Close"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-5">
          <div className="flex gap-4 items-center">
            {!isQuote && (
              <div className="w-24 h-20 rounded-2xl overflow-hidden bg-[#181822] border border-sakura-900/40 shrink-0">
                <ProductImage item={item} />
              </div>
            )}
            <div className="min-w-0">
              <h4 className="text-white font-bold text-sm sm:text-base leading-snug">{item.name}</h4>
              {mode === 'in_hand' && <p className="text-xs text-sakura-300/80 mt-1">{item.in_hand.unit === 'lot' && item.in_hand.lot_size ? `${item.in_hand.quantity} lot${item.in_hand.quantity === 1 ? '' : 's'} of ${item.in_hand.lot_size}` : item.in_hand.quantity} available • {pf(item.in_hand.price)} per {unitWord}</p>}
              {mode === 'wholesale' && !isCase && <p className="text-xs text-sakura-300/80 mt-1">{isPack ? 'Sold in lots of 10 packs only (price is per lot)' : 'MOQ: 5 boxes total across your order'}</p>}
              {isCase && <p className="text-xs text-sakura-300/80 mt-1">{isBundle ? 'Price per lot' : `Price per ${item.case_size || 20}-box case`}</p>}
            </div>
          </div>

          {!isQuote && (
            <div className="bg-[#101016] border border-sakura-900/40 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-sakura-300 uppercase tracking-wider">Quantity</span>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => setQty(clamp(qty - step))} disabled={qty <= minQty} className="w-8 h-8 rounded-lg bg-[#171722] border border-sakura-900/50 text-sakura-300 disabled:opacity-40 flex items-center justify-center"><Minus className="w-3.5 h-3.5" /></button>
                  <input
                    type="number" min={minQty} max={maxQty} step={step} value={qty}
                    onChange={(e) => setQty(clamp(parseInt(e.target.value, 10)))}
                    className="w-16 text-center bg-[#12121a] border border-sakura-500/30 rounded-lg py-1.5 text-white font-black text-sm focus:outline-none focus:border-sakura-400"
                  />
                  <button onClick={() => setQty(clamp(qty + step))} disabled={qty >= maxQty} className="w-8 h-8 rounded-lg bg-[#171722] border border-sakura-900/50 text-sakura-300 disabled:opacity-40 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              {mode === 'wholesale' && item.wholesale_price != null && (
                <label className={`mt-3 flex items-start gap-2 text-[11px] leading-snug ${wholesaleEligible ? 'text-sakura-200/90' : 'text-sakura-400/60'}`}>
                  <input type="checkbox" disabled={!wholesaleEligible} checked={wholesaleApplied} onChange={(e) => setUseWholesale(e.target.checked)} className="mt-0.5 accent-sakura-500" />
                  <span>I'm an approved wholesale client ({pf(item.wholesale_price)} each). Wholesale needs purchase history with us and an order of 30+ boxes{wholesaleEligible ? '.' : ' (raise quantity to 30+).'}</span>
                </label>
              )}
              {subtotal != null && (
                <div className="mt-3 pt-3 border-t border-sakura-900/40 flex items-center justify-between">
                  <span className="text-xs text-sakura-300/80">Est. subtotal (excl. shipping, fees & taxes)</span>
                  <span className="text-lg font-black text-white tabular-nums">{pf(subtotal)}</span>
                </div>
              )}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sakura-400">Your message</span>
              <button onClick={copy} className="text-[11px] text-sakura-300 hover:text-white inline-flex items-center gap-1">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}{copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-sakura-200/85 bg-[#101016] border border-sakura-900/40 rounded-2xl p-3 font-sans">{message}</pre>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-sakura-600 hover:bg-sakura-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-sakura-600/30 transition-all">
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
            <a href={mailHref} className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#14141e] hover:bg-sakura-950/60 text-sakura-200 border border-sakura-800/40 font-bold text-xs sm:text-sm">
              <Mail className="w-4 h-4 text-sakura-400" /> Email
            </a>
          </div>
          <p className="text-[10px] text-sakura-400/60 text-center">Nothing is charged here. Shipping, fees and taxes are not included; we'll confirm stock, shipping and your total before you pay. We ship within Australia only.</p>
        </div>
      </div>
    </div>
  );
}
