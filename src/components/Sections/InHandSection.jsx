import React from 'react';
import { useStore, matchesSearch } from '../../context/StoreContext';
import { InHandCard } from '../ProductCard';
import { PackageCheck, Truck } from 'lucide-react';

export default function InHandSection() {
  const { items, searchQuery, catalog } = useStore();
  const inHand = items
    .filter((i) => i.in_hand?.listed && i.in_hand.status !== 'removed' && matchesSearch(i, searchQuery))
    .sort((a, b) => (a.in_hand.status === 'available' ? 0 : 1) - (b.in_hand.status === 'available' ? 0 : 1));

  return (
    <section id="in-hand" className="py-12 bg-[#09090b] border-b border-sakura-900/40 scroll-mt-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sakura-400 mb-1">
              <PackageCheck className="w-3.5 h-3.5" />
              Ready to Ship from Melbourne
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">In-Hand Stock</h2>
            <p className="text-sakura-300/70 text-xs sm:text-sm mt-1 max-w-2xl">
              Want local stock without importing wholesale? These items are already with us in Melbourne. No MOQ, no import wait: pick up or ship via Australia Post.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 bg-[#12121a] border border-sakura-900/40 px-4 py-2 rounded-2xl text-xs text-sakura-300">
            <Truck className="w-4 h-4 text-sakura-400" />
            Pick-up or AusPost nationwide
          </div>
        </div>

        {catalog && inHand.length === 0 ? (
          <div className="bg-[#101016] rounded-3xl border border-sakura-900/40 p-12 text-center">
            <PackageCheck className="w-12 h-12 text-sakura-800 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white">No in-hand stock right now</h3>
            <p className="text-xs text-sakura-300/70 mt-1">Check back soon, or order wholesale from Japan or China.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {inHand.map((item) => <InHandCard key={item.id} item={item} />)}
          </div>
        )}
      </div>
    </section>
  );
}
