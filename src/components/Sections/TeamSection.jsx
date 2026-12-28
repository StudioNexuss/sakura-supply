import React from 'react';
import { CherryBlossomTreeIcon } from '../Header';

const TEAM = [
  { name: 'Jackson M', role: 'Founder' },
  { name: 'Amy P', role: 'Accounting' },
  { name: 'Akira Y', role: 'Shipping and packaging' },
  { name: 'Jian J', role: 'Shipping and packaging' },
];

export default function TeamSection() {
  return (
    <section id="team" className="py-12 bg-[#09090b] scroll-mt-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="bg-[#101016] border border-sakura-900/40 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sakura-950 text-sakura-300 text-xs font-bold tracking-wide uppercase border border-sakura-800/40">
            <CherryBlossomTreeIcon className="w-3.5 h-3.5" />
            Our Team
          </div>
          <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">The people behind Sakura Supply</h2>
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {TEAM.map((m) => (
              <div key={m.name} className="bg-[#14141e] border border-sakura-900/50 rounded-2xl p-5 text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-sakura-950 border border-sakura-800/40 flex items-center justify-center text-sakura-300 font-extrabold">
                  {m.name.split(' ').map((w) => w[0]).join('')}
                </div>
                <div className="mt-3 text-white font-bold text-sm">{m.name}</div>
                <div className="mt-1 text-sakura-300/80 text-xs">{m.role}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
