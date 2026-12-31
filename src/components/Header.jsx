import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Menu, X, ChevronDown, FileText, Mail, Home, Search, Boxes, PackageCheck, MessageCircle, Star, Briefcase } from 'lucide-react';

// Custom Minimalist Pink Cherry Blossom Tree SVG Logo
export function CherryBlossomTreeIcon({ className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path 
        d="M32 58V40C32 35 28 30 24 26M32 40C35 34 40 29 44 25M32 32C32 26 31 20 28 16M32 28C34 23 37 19 39 15" 
        stroke="#fda4b8" 
        strokeWidth="2.75" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      <path 
        d="M26 58C29 57 32 58 35 58C37 58 38 58 40 58" 
        stroke="#fda4b8" 
        strokeWidth="2.5" 
        strokeLinecap="round" 
      />
      <circle cx="32" cy="14" r="5.5" fill="#f43f6e" fillOpacity="0.85" />
      <circle cx="26" cy="16" r="4.5" fill="#fb7193" fillOpacity="0.9" />
      <circle cx="38" cy="15" r="4.5" fill="#fda4b8" fillOpacity="0.9" />
      <circle cx="20" cy="24" r="6" fill="#f43f6e" fillOpacity="0.8" />
      <circle cx="16" cy="20" r="4.5" fill="#fda4b8" fillOpacity="0.9" />
      <circle cx="24" cy="20" r="5" fill="#fb7193" fillOpacity="0.85" />
      <circle cx="45" cy="23" r="6" fill="#f43f6e" fillOpacity="0.8" />
      <circle cx="49" cy="19" r="4.5" fill="#fda4b8" fillOpacity="0.9" />
      <circle cx="41" cy="20" r="5" fill="#fb7193" fillOpacity="0.85" />
      <ellipse cx="21" cy="36" rx="2" ry="1" transform="rotate(-25 21 36)" fill="#fb7193" />
      <ellipse cx="44" cy="38" rx="2" ry="1.2" transform="rotate(30 44 38)" fill="#f43f6e" />
      <ellipse cx="37" cy="46" rx="1.8" ry="1" transform="rotate(-15 37 46)" fill="#fda4b8" />
    </svg>
  );
}

export function CurrencyToggle({ compact = false }) {
  const { currency, setCurrency, currencies, rates } = useStore();
  return (
    <label className="relative flex items-center bg-[#171722] p-1 rounded-xl border border-sakura-900/50" aria-label="Display currency">
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        className={`appearance-none bg-sakura-600 text-white pl-2.5 pr-7 ${compact ? 'py-1' : 'py-1.5'} text-[11px] sm:text-xs font-black rounded-lg tracking-wider cursor-pointer focus:outline-none focus:ring-2 focus:ring-sakura-400`}
      >
        {currencies.map((c) => (
          <option key={c.code} value={c.code} disabled={c.code !== 'AUD' && !rates[c.code]} className="bg-[#171722] text-white">
            {c.symbol} {c.code}
          </option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-3 w-3 h-3 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="2" fill="none" /></svg>
    </label>
  );
}

export const NAV_LINKS = [
  { id: 'top', label: 'Home', icon: Home, desc: 'Welcome & overview' },
  { id: 'wholesale', label: 'Price List', icon: Boxes, desc: 'Pokémon JP & CN, One Piece JP' },
  { id: 'wholesale-access', label: 'Wholesale', icon: Briefcase, desc: 'For businesses buying 30+ boxes' },
  { id: 'in-hand', label: 'In-Hand Stock', icon: PackageCheck, desc: 'Ready to ship from Melbourne' },
  { id: 'policies', label: 'Policies & How We Operate', icon: FileText, desc: 'MOQs, shipping, deposits & terms' },
  { id: 'reviews', label: 'Reviews', icon: Star, desc: 'Collector feedback' },
  { id: 'contact', label: 'Order / Inquire', icon: Mail, desc: 'WhatsApp & email' },
];

export default function Header() {
  const { businessInfo, searchQuery, setSearchQuery, scrollTo, fxLabel } = useStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setDropdownOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    scrollTo('wholesale');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#09090b]/95 backdrop-blur-md border-b border-sakura-900/40 shadow-md">
      {/* Top Minimalist Dark/Pink Notice Bar */}
      <div className="bg-[#050507] text-sakura-300 text-xs py-1.5 px-4 font-medium border-b border-sakura-950/60">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sakura-300 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-sakura-400 animate-pulse" />
              Melbourne, VIC &bull; Pokémon &amp; One Piece TCG
            </span>
            <span className="hidden md:inline text-sakura-900">|</span>
            <a href={`https://wa.me/${businessInfo.whatsappDigits}`} target="_blank" rel="noopener noreferrer" className="hidden md:inline-flex items-center gap-1 text-sakura-400/80 hover:text-white">
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp <span className="text-sakura-200">{businessInfo.whatsapp}</span>
            </a>
          </div>
          <span className="text-sakura-300 font-semibold tabular-nums" title="Wise mid-market rate, refreshed daily">
            {fxLabel}
          </span>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-20 gap-3">
          {/* LEFT: Menu + Currency */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-1">
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold rounded-xl border transition-all ${
                  dropdownOpen
                    ? 'bg-sakura-950 text-sakura-200 border-sakura-500/50 ring-2 ring-sakura-500/20'
                    : 'bg-[#121218] text-sakura-300 border-sakura-900/40 hover:bg-sakura-950/40 hover:border-sakura-500/30'
                }`}
                aria-expanded={dropdownOpen}
                aria-label="Site Navigation Menu"
              >
                <Menu className="w-4 h-4 text-sakura-400" />
                <span className="hidden md:inline font-bold">Menu</span>
                <ChevronDown className={`w-3.5 h-3.5 text-sakura-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-[#0e0e14] rounded-2xl shadow-2xl border border-sakura-500/30 py-2.5 z-50">
                  <div className="px-4 py-2 border-b border-sakura-900/40 mb-1 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-sakura-400">Sakura Supply</p>
                      <p className="text-xs text-sakura-200">Navigation Menu</p>
                    </div>
                    <span className="text-[10px] text-sakura-400/60">Melbourne, VIC</span>
                  </div>
                  <div className="py-1">
                    {NAV_LINKS.map((link) => {
                      const Icon = link.icon;
                      return (
                        <button
                          key={link.id}
                          onClick={() => { scrollTo(link.id); setDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors text-sakura-300 hover:bg-[#14141e] hover:text-white"
                        >
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-[#181824] text-sakura-400">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-xs sm:text-sm font-bold">{link.label}</span>
                            <p className="text-[11px] text-sakura-400/60 truncate">{link.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <CurrencyToggle />
          </div>

          {/* CENTER: Logo */}
          <div
            onClick={() => scrollTo('top')}
            className="flex flex-col items-center justify-center cursor-pointer group shrink-0"
            title="Sakura Supply - Home"
          >
            <div className="group-hover:scale-110 transition-transform duration-300">
              <CherryBlossomTreeIcon className="w-9 h-9 sm:w-10 sm:h-10" />
            </div>
            <div className="text-center -mt-0.5">
              <div className="font-extrabold text-base sm:text-lg tracking-widest text-white group-hover:text-sakura-400 transition-colors">
                SAKURA <span className="text-sakura-400 font-black">SUPPLY</span>
              </div>
              <p className="text-[9px] tracking-widest text-sakura-400/80 uppercase font-semibold">
                Melbourne &bull; Authentics
              </p>
            </div>
          </div>

          {/* RIGHT: Search */}
          <div className="hidden sm:flex items-center justify-end flex-1">
            <form onSubmit={onSearchSubmit} className="relative w-full max-w-xs">
              <div className="flex items-center bg-[#12121a] border border-sakura-500/30 rounded-full px-3 py-1.5 focus-within:border-sakura-400 focus-within:ring-2 focus-within:ring-sakura-500/20 w-full transition-all">
                <Search className="w-4 h-4 text-sakura-400 shrink-0 mr-2.5" />
                <input
                  type="text"
                  placeholder="Search sets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-sakura-100 placeholder-sakura-400/50 text-xs sm:text-sm focus:outline-none"
                />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery('')} className="text-sakura-400 hover:text-white shrink-0 ml-1.5 p-0.5" title="Clear search">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </form>
          </div>
          <div className="sm:hidden flex-1" />
        </div>
      </div>
    </header>
  );
}
