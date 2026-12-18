'use client';

import React from 'react';

interface BrandCoinMarkProps {
  size?: number;
  className?: string;
}

/**
 * BMcoins Monogram Coin Mark
 * Reeded-edge sterling coin housing the "BM" monogram.
 */
export const BrandCoinMark: React.FC<BrandCoinMarkProps> = ({
  size = 40,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`rim-${uid}`} x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E949C" />
          <stop offset="45%" stopColor="#F5F7FA" />
          <stop offset="62%" stopColor="#9AA1AA" />
          <stop offset="100%" stopColor="#E9EDF2" />
        </linearGradient>
        <radialGradient id={`face-${uid}`} cx="34%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#2A2D34" />
          <stop offset="58%" stopColor="#16171B" />
          <stop offset="100%" stopColor="#0D0D0F" />
        </radialGradient>
        <linearGradient id={`bm-${uid}`} x1="32" y1="36" x2="90" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8BEC7" />
          <stop offset="42%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#D4D8DF" />
          <stop offset="100%" stopColor="#F5F7FA" />
        </linearGradient>
      </defs>
      {/* Outer Reeded Metallic Rim */}
      <circle cx="60" cy="60" r="56" fill={`url(#rim-${uid})`} />
      <circle
        cx="60"
        cy="60"
        r="52.5"
        fill="none"
        stroke="#111111"
        strokeWidth="2.2"
        strokeDasharray="2.4 2.4"
        opacity="0.55"
      />
      {/* Recessed Obsidian Face */}
      <circle cx="60" cy="60" r="47.5" fill={`url(#face-${uid})`} />
      <circle
        cx="60"
        cy="60"
        r="43"
        fill="none"
        stroke={`url(#rim-${uid})`}
        strokeWidth="1.2"
        opacity="0.6"
      />
      {/* BM Monogram */}
      <path
        d="M34 42H50C55.1 42 58.2 44.6 58.2 49C58.2 52.2 56.5 54.4 53.8 55.4C57.2 56.3 59.4 58.9 59.4 62.6C59.4 67.5 55.7 70.5 50 70.5H34V42ZM40.6 53.3H48.7C51.1 53.3 52.3 52.1 52.3 50.1C52.3 48.1 51.1 47.1 48.7 47.1H40.6V53.3ZM40.6 65.4H49.3C51.9 65.4 53.3 64.1 53.3 61.9C53.3 59.7 52.4 58.4 49.8 58.4H40.6V65.4Z"
        fill={`url(#bm-${uid})`}
      />
      <path
        d="M63.8 70.5V42H70.7L76.6 58.6L82.5 42H89.4V70.5H83.6V52.4L78.4 66.5H74.8L69.6 52.4V70.5H63.8Z"
        fill={`url(#bm-${uid})`}
      />
      <circle cx="60" cy="84" r="2.4" fill="#C85A6E" />
    </svg>
  );
};

interface BrandLogoProps {
  compact?: boolean;
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  compact = false,
  showTagline = false,
}) => {
  return (
    <div className="inline-flex items-center gap-3 group select-none">
      <BrandCoinMark
        size={compact ? 34 : 38}
        className="transition-transform duration-500 group-hover:rotate-15 drop-shadow-xs"
      />
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-0.5 tracking-tight">
          <span className="font-serif-display text-2xl font-bold text-obsidian">
            BM
          </span>
          <span className="font-sans text-sm font-semibold uppercase tracking-[0.18em] text-obsidian ml-0.5">
            coins
          </span>
          <span className="ml-1 inline-block size-1.5 rounded-full bg-burgundy" />
        </div>
        {showTagline && (
          <span className="mt-1 text-[9px] uppercase tracking-[0.24em] text-sterling">
            Fine Silver Bullion
          </span>
        )}
      </div>
    </div>
  );
};
