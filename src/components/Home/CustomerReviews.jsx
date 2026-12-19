import React from 'react';
import { useStore } from '../../context/StoreContext';
import { CherryBlossomTreeIcon } from '../Header';
import { Star, CheckCircle2, Users, ArrowRight } from 'lucide-react';

export default function CustomerReviews() {
  const { reviews, businessInfo } = useStore();
  const displayOrders = 220;
  const allReviews = reviews && reviews.length > 0 ? reviews : [];

  const averageScore = allReviews.length > 0
    ? (allReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / allReviews.length).toFixed(2)
    : '4.98';

  return (
    <section id="reviews" className="py-12 bg-[#09090b] border-b border-sakura-900/40 scroll-mt-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sakura-400 mb-1">
              <CherryBlossomTreeIcon className="w-3.5 h-3.5" />
              Verified Australian Collector Feedback
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Customer Reviews & Experiences
            </h2>
            <p className="text-sakura-300/70 text-xs sm:text-sm mt-1">
              Feedback from Australian collectors and stores.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#12121a] border border-sakura-900/40 px-4 py-2 rounded-2xl">
            <div className="flex items-center text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <div className="text-xs">
              <span className="font-extrabold text-white">{averageScore} / 5.0</span>
              <span className="text-sakura-400/70 ml-1.5">({displayOrders}+ orders)</span>
            </div>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {allReviews.map((rev) => (
            <div 
              key={rev.id}
              className="bg-[#101018] hover:bg-[#141420] border border-sakura-900/40 rounded-3xl p-5 flex flex-col justify-between transition-all hover:border-sakura-500/40 shadow-xs"
            >
              <div>
                {/* Rating stars & verified badge */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center text-amber-400">
                    {[...Array(Number(rev.rating) || 5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    {rev.orderId && (
                      <span className="text-[9px] font-mono text-sakura-400/80 bg-sakura-950/60 px-1.5 py-0.5 rounded border border-sakura-900/50">
                        #{rev.orderId}
                      </span>
                    )}
                    {rev.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded-md border border-emerald-800/40">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>
                </div>

                {/* Comment quote */}
                <p className="text-sakura-200/90 text-xs leading-relaxed italic mb-4">
                  "{rev.comment}"
                </p>
              </div>

              {/* Author & Product Info */}
              <div className="pt-3 border-t border-sakura-950 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{rev.author}</span>
                  <span className="text-sakura-400/60 text-[10px]">{rev.date || 'Recent'}</span>
                </div>
                <div className="text-[11px] text-sakura-400 font-medium truncate mt-0.5">
                  Ordered: {rev.product}
                </div>
                <div className="text-sakura-400/60 text-[10px] mt-0.5">
                  {rev.location}
                </div>
              </div>
            </div>
          ))}
        </div>

        {businessInfo.facebookGroup && (
          <a
            href={businessInfo.facebookGroup}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 group flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#101018] hover:bg-[#141420] border border-sakura-900/40 hover:border-sakura-500/40 rounded-3xl p-5 transition-all"
          >
            <span className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-sakura-950 border border-sakura-800/40 flex items-center justify-center text-sakura-400 shrink-0"><Users className="w-5 h-5" /></span>
              <span>
                <span className="block text-white font-bold text-sm">More reviews in our Facebook group</span>
                <span className="block text-xs text-sakura-300/70">Buyer feedback, new arrivals and stock drops</span>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sakura-600/30 group-hover:bg-sakura-600 text-sakura-200 group-hover:text-white border border-sakura-500/40 font-bold text-xs self-start sm:self-auto">
              Join the group <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </a>
        )}
      </div>
    </section>
  );
}
