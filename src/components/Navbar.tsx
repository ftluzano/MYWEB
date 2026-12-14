import React from 'react';
export const Navbar: React.FC = () => {
  return (
    <header className="mt-2 w-full bg-[#08080c]/40 backdrop-blur-sm border-b border-red-950/40 py-2.5 sm:py-3 pt-safe select-none sticky top-2 z-50">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 flex items-center justify-center">
        {/* Brand: KYLE DOMAIN */}
        <div className="flex items-center gap-2.5 sm:gap-3 group cursor-pointer">
          <span
            id="kyle-domain-brand"
            className="font-graffiti text-2xl sm:text-4xl md:text-[2.75rem] font-bold tracking-[0.10em] sm:tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-100 to-red-500 drop-shadow-[0_0_14px_rgba(239,68,68,0.7)] group-hover:drop-shadow-[0_0_22px_rgba(239,68,68,0.95)] transition-all select-none leading-none pt-0.5 whitespace-nowrap"
            title="KYLE DOMAIN"
          >
            KYLE DOMAIN
          </span>
        </div>
      </div>
    </header>
  );
};
