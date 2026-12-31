import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { RegionTabs } from './WholesaleSection';
import { FileText, Truck, ShieldAlert, ListOrdered, Layers, CreditCard } from 'lucide-react';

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
            <Card icon={Layers} title="MOQ & Pricing">
              <ul className="space-y-2 text-xs sm:text-sm text-sakura-200/85">
                <li><strong className="text-white">MOQ:</strong> {region === 'misc' ? 'booster packs are sold in lots of 10 only (prices shown are per lot of 10); bulk lots are a flat price per lot' : '5 boxes total'}</li>
                <li><strong className="text-white">Price:</strong> the standard price per item for every order</li>
                <li><strong className="text-white">Wholesale (30+ boxes):</strong> approved wholesale clients only, on orders of 30+ boxes (<button onClick={() => document.getElementById('wholesale-access')?.scrollIntoView({ behavior: 'smooth' })} className="underline text-sakura-300 hover:text-white">see Wholesale</button>)</li>
                {region === 'chinese' && <li><strong className="text-white">Booster box cases:</strong> Price and Wholesale per case (20 boxes per case; 30th Celebration is 12)</li>}
                <li className="text-sakura-300/70">{sentence(meta.price_note) || 'All prices in AUD. Shipping, fees and taxes not included'}{meta.last_price_update ? `. Last price update ${meta.last_price_update}.` : '.'}</li>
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

            <Card icon={ShieldAlert} title="Policies, Import Taxes & Customs Deposit" className="lg:col-span-2">
              <ul className="space-y-2 text-xs sm:text-sm text-sakura-200/85 list-disc pl-5 marker:text-sakura-500">
                {meta.policies.flatMap((p) => splitPolicy(p)).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </Card>

            <Card icon={Truck} title="Shipping" className="lg:col-span-2">
              <ul className="space-y-2 text-xs sm:text-sm text-sakura-200/85 list-disc pl-5 marker:text-sakura-500">
                <li><strong className="text-white">Shipping is not included</strong> in any price or total shown, and neither are any fees or taxes.</li>
                <li>We currently ship within Australia only. We're looking to expand internationally, but for now all orders are delivered within Australia (or picked up locally in Melbourne).</li>
              </ul>
            </Card>

            <Card icon={CreditCard} title="Payment" className="lg:col-span-2">
              <p className="text-xs sm:text-sm text-sakura-200/85">Pay via {businessInfo.paymentMethods}. Orders over AUD $1,000 include a 20% refundable import deposit. Prices shown in USD, CAD, GBP, EUR or JPY are a guide only, converted at Wise's daily mid-market rate; all prices are set in AUD.</p>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}
