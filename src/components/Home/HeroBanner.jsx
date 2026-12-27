import React from 'react';
import { useStore } from '../../context/StoreContext';
import { CherryBlossomTreeIcon } from '../Header';
import { ArrowRight, Boxes, PackageCheck, CheckCircle2, FileText } from 'lucide-react';

export default function HeroBanner() {
  const { scrollTo, catalog, items } = useStore();
  const jpUpdate = catalog?.regions?.japanese?.last_price_update;
  // Total units in hand (sum of quantities), not the number of listings.
  const inHandCount = items.filter((i) => i.in_hand?.listed && i.in_hand.status === 'available').reduce((n, i) => n + (Number(i.in_hand.quantity) || 0), 0);

  return (
    <div id="top" className="relative overflow-hidden bg-[#09090b] text-sakura-100 py-16 sm:py-20 border-b border-sakura-900/40 scroll-mt-32">
      {/* Subtle Sakura Pink Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-80 bg-sakura-600/10 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="max-w-2xl">
          <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#14141e] border border-sakura-500/30 text-sakura-300 text-xs sm:text-sm font-medium mb-6">
            <CherryBlossomTreeIcon className="w-4 h-4" />
            <span>Melbourne, VIC</span>
            <span className="text-sakura-900">&bull;</span>
            <span className="text-sakura-300 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              100% Factory Sealed
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
            Pokémon & One Piece TCG{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sakura-300 via-sakura-400 to-rose-300">Wholesale</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-sakura-200/80 leading-relaxed font-normal">
            Import sealed Pokémon (Japanese & Chinese) and One Piece (Japanese) booster boxes direct from Japan and China from just 5 boxes, with wholesale pricing for regular 30+ box buyers, or grab ready-to-ship stock already in hand in Melbourne. Pick what you want and message us to order.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => scrollTo('wholesale')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-sakura-600 hover:bg-sakura-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-sakura-600/30 hover:shadow-sakura-500/40 hover:-translate-y-0.5 transition-all"
            >
              <Boxes className="w-4 h-4" />
              View Wholesale Pricing
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollTo('in-hand')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#14141e] hover:bg-sakura-950/60 text-sakura-200 border border-sakura-800/40 font-bold text-xs sm:text-sm hover:border-sakura-500/40 transition-colors"
            >
              <PackageCheck className="w-4 h-4 text-sakura-400" />
              In-Hand Stock
            </button>
            <button
              onClick={() => scrollTo('policies')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#14141e] hover:bg-sakura-950/60 text-sakura-200 border border-sakura-800/40 font-bold text-xs sm:text-sm hover:border-sakura-500/40 transition-colors"
            >
              <FileText className="w-4 h-4 text-sakura-400" />
              How We Operate
            </button>
          </div>

          <div className="mt-10 pt-6 border-t border-sakura-900/40 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div>
              <div className="text-2xl font-black text-white">5x</div>
              <div className="text-xs text-sakura-400/80 mt-0.5">MOQ per item</div>
            </div>
            <div>
              <div className="text-2xl font-black text-white">{inHandCount > 0 ? `${inHandCount} in hand` : 'JP + CN'}</div>
              <div className="text-xs text-sakura-400/80 mt-0.5">{inHandCount > 0 ? 'Ready to ship from VIC' : 'Direct import'}</div>
            </div>
            <div>
              <div className="text-2xl font-black text-white">{jpUpdate || 'Daily'}</div>
              <div className="text-xs text-sakura-400/80 mt-0.5">Last price update</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
