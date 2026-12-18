import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E6E4DF] bg-white pb-24 sm:pb-10 pt-10 sm:pt-12">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-10 xl:px-16">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/" className="inline-block">
              <BrandLogo />
            </Link>
            <p className="mt-2.5 text-xs text-sterling">
              Fine silver bullion priced live in USD for the United States.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-sterling"
          >
            <Link href="/?category=silver-coins" className="hover:text-burgundy transition">
              Silver Coins
            </Link>
            <Link href="/?category=silver-bars" className="hover:text-burgundy transition">
              Silver Bars
            </Link>
            <Link href="/?category=silver-rounds" className="hover:text-burgundy transition">
              Silver Rounds
            </Link>
            <Link href="/?category=junk-silver" className="hover:text-burgundy transition">
              Junk Silver
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#E6E4DF] pt-5 text-[11px] text-sterling sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 BMcoins · USD ($)</span>
          <span>Shipping &amp; state tax confirmed directly by our sales desk.</span>
        </div>
      </div>
    </footer>
  );
};
