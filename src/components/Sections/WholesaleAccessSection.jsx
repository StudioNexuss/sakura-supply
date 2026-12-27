import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Briefcase, Repeat, Boxes, History, MessageCircle, Globe } from 'lucide-react';

const POINTS = [
  { icon: Repeat, title: 'Consistent 30+ box buyers', text: 'Wholesale is for businesses and clients who consistently buy 30+ boxes.' },
  { icon: History, title: 'Purchase history required', text: 'Wholesale only applies to customers who have purchase history with us and are looking to place 30+ box orders.' },
  { icon: Boxes, title: '30+ boxes every order', text: 'Even with wholesale access, an order must be 30+ boxes to get wholesale prices. Smaller orders use the standard Price.' },
];

export default function WholesaleAccessSection() {
  const { openInquiry } = useStore();
  const apply = () => openInquiry({ id: 'wholesale-access', name: 'Wholesale access (30+ boxes)', region: 'japanese', pricing_type: 'quote' }, 'quote');
  return (
    <section id="wholesale-access" className="py-12 bg-[#0b0b10] border-b border-sakura-900/40 scroll-mt-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sakura-400 mb-1">
            <Briefcase className="w-3.5 h-3.5" />
            Wholesale
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Wholesale pricing for 30+ box buyers</h2>
          <p className="text-sakura-300/70 text-xs sm:text-sm mt-1 max-w-2xl">
            Every item lists a Price and a Wholesale (30+ boxes) price. Wholesale prices are reserved for businesses and regular clients who consistently buy in volume.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-[#101016] border border-sakura-900/40 rounded-3xl p-5 sm:p-6 shadow-sm">
              <div className="p-2 bg-sakura-950 rounded-xl text-sakura-400 border border-sakura-800/40 inline-flex mb-3"><Icon className="w-4 h-4" /></div>
              <h3 className="font-bold text-white text-sm sm:text-base">{title}</h3>
              <p className="text-xs sm:text-sm text-sakura-200/80 mt-1.5 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 bg-[#101016] border border-sakura-900/40 rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-sakura-200/85">
            <Globe className="w-4 h-4 text-sakura-400 mt-0.5 shrink-0" />
            <span>Shipping, fees and taxes are not included in any price. We're looking to expand internationally, but for now we ship within Australia only.</span>
          </div>
          <button onClick={apply} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-sakura-600 hover:bg-sakura-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-sakura-600/30 shrink-0">
            <MessageCircle className="w-4 h-4" /> Ask about wholesale access
          </button>
        </div>
      </div>
    </section>
  );
}
