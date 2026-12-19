import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E6E4DF] bg-white pt-8 pb-24 sm:py-10">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 sm:px-10 md:flex-row md:items-center md:justify-between xl:px-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
          <Link href="/" className="inline-block w-fit">
            <BrandLogo compact />
          </Link>
          <span className="text-xs text-sterling">
            Fine silver bullion priced live in USD.
          </span>
        </div>

        <span className="text-[11px] text-sterling">
          © 2026 BMcoins
        </span>
      </div>
    </footer>
  );
};
