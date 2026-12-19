import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { RegionTabs } from './WholesaleSection';
import { FileText, Plane, Truck, ShieldAlert, ListOrdered, Layers, CreditCard } from 'lucide-react';

// Sheet text is often ALL CAPS: turn it into sentence case, keeping proper nouns.
export function sentence(t) {
  if (!t) return t;
  if (t !== t.toUpperCase()) return t;
  const s = t.toLowerCase();
  return (s.charAt(0).toUpperCase() + s.slice(1))
    .replace(/\bfedex\b/g, 'FedEx').replace(/\bdhl\b/g, 'DHL').replace(/\baud\b/g, 'AUD')
    .replace(/\bjapan\b/g, 'Japan').replace(/\bchina\b/g, 'China').replace(/\baustralia post\b/g, 'Australia Post')
    .replace(/\bxl\b/g, 'XL').replace(/\best\.\s/g, 'est. ');
}

function Card({ icon: Icon, title, children, className = '' }) {
  return (
    <div className={`bg-[#101016] border border-sakura-900/40 rounded-3xl p-5 sm:p-6 shadow-sm ${className}`}>
      <div className="flex items-center gap-2.5 mb-4">
        <div className="p-2 bg-sakura-950 rounded-xl text-sakura-400 border border-sakura-800/40"><Icon className="w-4 h-4" /></div>
        <h3 className="font-bold text-white text-sm sm:text-base">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function ShippingTable({ table }) {
  const { formatPrice } = useStore();
  if (!table?.rows?.length) return null;
  const toCell = (v) => {
    if (!v) return '—';
    const n = Number(String(v).replace(/[$,]/g, ''));
    return /^\$[\d,]+(\.\d+)?$/.test(v) && !Number.isNaN(n) ? formatPrice(n) : v;
  };
  const rows = table.rows.filter((r) => r.standard || r.express);
  const lastCol = table.columns?.[3] || 'Notes';
  const uniqueNotes = [...new Set(table.rows.map((r) => r.note).filter(Boolean))];
  const noteIsShared = uniqueNotes.length === 1;
  const showExpress = rows.some((r) => r.express);
  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-sakura-900/40">
        <table className="w-full text-xs">
          <thead className="bg-[#171722] text-sakura-400 uppercase tracking-wider text-[10px]">
            <tr>
              <th className="text-left px-3 py-2 font-bold">Total qty</th>
              <th className="text-right px-3 py-2 font-bold">Standard</th>
              {showExpress && <th className="text-right px-3 py-2 font-bold">Express</th>}
              {!noteIsShared && <th className="text-left px-3 py-2 font-bold">{lastCol}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-sakura-950/60 text-sakura-200/90">
                <td className="px-3 py-1.5 font-semibold text-white">{r.quantity}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{toCell(r.standard)}</td>
                {showExpress && <td className="px-3 py-1.5 text-right tabular-nums">{toCell(r.express)}</td>}
                {!noteIsShared && <td className="px-3 py-1.5 text-sakura-300/80">{sentence(r.note)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {noteIsShared && <p className="mt-2 text-[11px] text-sakura-300/70">{sentence(uniqueNotes[0])}</p>}
      {table.rows.some((r) => !r.standard && !r.express) && (
        <p className="mt-1 text-[11px] text-sakura-300/70">Larger quantities: customised quote, please message us.</p>
      )}
    </div>
  );
}

// Splits the long import-deposit paragraph into scannable points.
function splitPolicy(text) {
  return text
    .split(/(?<=\.)\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function PoliciesSection() {
  const { catalog, businessInfo } = useStore();
  const [region, setRegion] = useState('japanese');
  const meta = catalog?.regions?.[region];

  return (
    <section id="policies" className="py-12 bg-[#09090b] border-b border-sakura-900/40 scroll-mt-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sakura-400 mb-1">
              <FileText className="w-3.5 h-3.5" />
              Policies & How We Operate
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">How Ordering Works</h2>
            <p className="text-sakura-300/70 text-xs sm:text-sm mt-1 max-w-2xl">
              Placing an order means you consent and agree to these terms and policies. Please read them before messaging us.
            </p>
          </div>
          <RegionTabs region={region} setRegion={setRegion} />
        </div>

        {!meta ? (
          <div className="text-center text-sakura-300/70 text-sm py-12">Loading policies…</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card icon={Layers} title="MOQ & Pricing Tiers">
              <ul className="space-y-2 text-xs sm:text-sm text-sakura-200/85">
                <li><strong className="text-white">MOQ:</strong> 5x / item (5x total)</li>
                <li><strong className="text-white">Tier 1:</strong> 5–9 boxes per item</li>
                <li><strong className="text-white">Tier 2:</strong> 10–19 boxes per item</li>
                <li><strong className="text-white">Tier 3:</strong> 20+ boxes per item</li>
                {region === 'chinese' && <li><strong className="text-white">20-box cases:</strong> flat price, no tiered discounts</li>}
                <li className="text-sakura-300/70">{sentence(meta.price_note) || 'All prices in AUD and may be subject to change'}{meta.last_price_update ? `. Last price update ${meta.last_price_update}.` : '.'}</li>
              </ul>
            </Card>

            <Card icon={ListOrdered} title="How to Order">
              <ol className="space-y-2 text-xs sm:text-sm text-sakura-200/85">
                {meta.how_to_order.map((step, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="w-5 h-5 shrink-0 rounded-full bg-sakura-600 text-white text-[10px] font-black flex items-center justify-center">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card icon={ShieldAlert} title="Import Taxes, Customs Deposit & Shipping Terms" className="lg:col-span-2">
              <ul className="space-y-2 text-xs sm:text-sm text-sakura-200/85 list-disc pl-5 marker:text-sakura-500">
                {meta.policies.flatMap((p) => splitPolicy(p)).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </Card>

            <Card icon={Plane} title={sentence(meta.shipping.international.title) || 'International shipping'}>
              <ShippingTable table={meta.shipping.international} />
            </Card>

            <Card icon={Truck} title="Australia Post shipping to you, nationwide">
              <ShippingTable table={meta.shipping.domestic} />
              <p className="mt-2 text-[11px] text-sakura-300/70">Local pick-up from Melbourne is also available.</p>
            </Card>

            <Card icon={CreditCard} title="Payment" className="lg:col-span-2">
              <p className="text-xs sm:text-sm text-sakura-200/85">Pay via {businessInfo.paymentMethods}. Orders over AUD $1,000 include a 20% refundable import deposit. Prices shown in JPY are a guide only, converted at Wise's daily mid-market rate; all prices are set in AUD.</p>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}
