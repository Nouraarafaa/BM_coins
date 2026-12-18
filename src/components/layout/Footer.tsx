import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#080A0E] pb-20 sm:pb-8 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Link to="/" className="inline-block">
              <BrandLogo />
            </Link>
            <p className="mt-2 text-xs text-sterling/65">
              Live spot-indexed silver bullion for the United States.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-sterling/80"
          >
            <Link to="/?category=silver-coins" className="hover:text-electric-teal transition">
              Silver Coins
            </Link>
            <Link to="/?category=silver-bars" className="hover:text-electric-teal transition">
              Silver Bars
            </Link>
            <Link to="/?category=silver-rounds" className="hover:text-electric-teal transition">
              Silver Rounds
            </Link>
            <Link to="/?category=junk-silver" className="hover:text-electric-teal transition">
              Junk Silver
            </Link>
            <Link to="/#spot-hub" className="text-electric-teal hover:underline">
              Spot &amp; Calculator
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/8 pt-5 text-[11px] text-sterling/50 sm:flex-row sm:items-center sm:justify-between">
          <span>Â© 2026 BMcoins Â· USD ($)</span>
          <span>Shipping &amp; state tax confirmed directly by our sales desk.</span>
        </div>
      </div>
    </footer>
  );
};
