import React from 'react';
import { useStore } from '../context/StoreContext';
import { CherryBlossomTreeIcon, NAV_LINKS, CurrencyToggle } from './Header';
import { Plane, Truck, PackageCheck, ShieldCheck, ChevronUp } from 'lucide-react';

const FEATURES = [
  { icon: Plane, title: 'Direct Import', text: 'Sourced direct from Japan and China, tracked the whole way.' },
  { icon: PackageCheck, title: 'In-Hand Stock', text: 'Ready-to-ship sealed product held in Melbourne.' },
  { icon: Truck, title: 'Australia-wide', text: 'We ship within Australia only for now, or local pick-up.' },
  { icon: ShieldCheck, title: 'Clear Terms', text: 'Clear prices. Shipping, fees and taxes are quoted separately.' },
];

export default function Footer() {
  const { businessInfo, scrollTo, fxLabel, catalog } = useStore();
  return (
    <footer className="bg-[#070709] text-sakura-200/80 pt-16 pb-12 border-t border-sakura-900/40 mt-4">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 pb-12 border-b border-sakura-900/30">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3 bg-[#0d0d12] p-4 rounded-2xl border border-sakura-900/30">
              <div className="p-2.5 bg-sakura-950 rounded-xl text-sakura-400 border border-sakura-800/40 shrink-0"><Icon className="w-5 h-5" /></div>
              <div>
                <h4 className="text-white text-sm font-semibold">{title}</h4>
                <p className="text-xs text-sakura-300/70 mt-1">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 py-10 border-b border-sakura-900/30">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <CherryBlossomTreeIcon className="w-7 h-7" />
              <span className="font-extrabold text-lg text-white tracking-widest">SAKURA <span className="text-sakura-400 font-semibold">SUPPLY</span></span>
            </div>
            <p className="text-xs text-sakura-300/70 leading-relaxed pr-4">{businessInfo.shortIntro}</p>
            <div className="pt-2 text-xs space-y-1.5 text-sakura-300">
              <div><strong className="text-white">Location:</strong> {businessInfo.location}</div>
              <div><strong className="text-white">WhatsApp:</strong> <span className="text-sakura-400">{businessInfo.whatsapp}</span></div>
              <div><strong className="text-white">Email:</strong> <span className="text-sakura-400">{businessInfo.email}</span></div>
            </div>
          </div>
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sakura-400">Site Sections</h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {NAV_LINKS.map((l) => (
                <li key={l.id}><button onClick={() => scrollTo(l.id)} className="text-sakura-300/70 hover:text-white transition-colors">{l.label}</button></li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sakura-400">Currency</h4>
            <CurrencyToggle compact />
            <p className="text-[11px] text-sakura-300/70">{fxLabel}. Wise mid-market rate, refreshed daily. USD, CAD, GBP, EUR and JPY prices are a guide; all prices are set and charged in AUD.</p>
            {catalog?.synced_at && <p className="text-[11px] text-sakura-400/60">Price list synced {new Date(catalog.synced_at).toLocaleString('en-AU', { timeZone: 'Australia/Melbourne', dateStyle: 'medium', timeStyle: 'short' })} (Melbourne)</p>}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sakura-400/60">
          <span>&copy; {new Date().getFullYear()} {businessInfo.name}. All rights reserved.</span>
          <button onClick={() => scrollTo('top')} className="inline-flex items-center gap-1 hover:text-white"><ChevronUp className="w-3.5 h-3.5" /> Back to top</button>
        </div>
      </div>
    </footer>
  );
}
