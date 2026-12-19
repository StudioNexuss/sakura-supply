import React from 'react';
import { useStore } from '../../context/StoreContext';
import { CherryBlossomTreeIcon } from '../Header';
import { MessageCircle, Mail, MapPin, CreditCard, ArrowRight } from 'lucide-react';

export default function ContactSection() {
  const { businessInfo, openInquiry } = useStore();
  const general = () => openInquiry({ id: 'general', name: 'General inquiry', region: 'japanese', pricing_type: 'quote' }, 'quote');

  return (
    <section id="contact" className="py-12 bg-[#09090b] scroll-mt-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="bg-[#101016] border border-sakura-900/40 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sakura-950 text-sakura-300 text-xs font-bold tracking-wide uppercase border border-sakura-800/40">
                <CherryBlossomTreeIcon className="w-3.5 h-3.5" />
                Order / Inquire
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Message us to place your order</h2>
              <p className="text-sakura-200/80 text-xs sm:text-sm leading-relaxed">{businessInfo.shortIntro}</p>
              <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-sakura-300">
                <span className="flex items-center gap-1.5 font-medium"><MapPin className="w-4 h-4 text-sakura-400" />{businessInfo.location}</span>
                <span className="flex items-center gap-1.5 font-medium"><CreditCard className="w-4 h-4 text-sakura-400" />{businessInfo.paymentMethods}</span>
              </div>
              <button onClick={general} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-sakura-600 hover:bg-sakura-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-sakura-600/30 hover:-translate-y-0.5 transition-all">
                <MessageCircle className="w-4 h-4" /> Start an inquiry <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-5 bg-[#14141e] border border-sakura-900/50 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-white text-sm border-b border-sakura-900/40 pb-3">Contact details</h3>
              <a href={`https://wa.me/${businessInfo.whatsappDigits}`} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-xl bg-sakura-950 border border-sakura-800/40 flex items-center justify-center text-sakura-400 shrink-0"><MessageCircle className="w-4 h-4" /></div>
                <div><div className="text-[10px] uppercase tracking-wider font-bold text-sakura-400/80">WhatsApp (preferred)</div><div className="text-white font-semibold text-sm group-hover:text-sakura-300">{businessInfo.whatsapp}</div></div>
              </a>
              <a href={`mailto:${businessInfo.email}`} className="flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-xl bg-sakura-950 border border-sakura-800/40 flex items-center justify-center text-sakura-400 shrink-0"><Mail className="w-4 h-4" /></div>
                <div><div className="text-[10px] uppercase tracking-wider font-bold text-sakura-400/80">Email</div><div className="text-white font-semibold text-sm group-hover:text-sakura-300 break-all">{businessInfo.email}</div></div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
