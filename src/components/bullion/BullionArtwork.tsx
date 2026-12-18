'use client';

import React from 'react';
import type { BullionVisualType } from '../../types';

interface BullionArtworkProps {
  type: BullionVisualType;
  className?: string;
}

/**
 * High-craft bespoke SVG bullion artwork for Phase 1 storefront cards.
 * Uses brushed sterling gradients, reeded edges, and assay hallmarks.
 */
export const BullionArtwork: React.FC<BullionArtworkProps> = ({
  type,
  className = 'w-full h-full',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const isBar = type.startsWith('bar-');

  if (isBar) {
    const labelMap: Record<string, { weight: string; mint: string; purity: string }> = {
      'bar-1oz': { weight: '1 TROY OZ', mint: 'BMCOINS', purity: '.999 FINE SILVER' },
      'bar-10oz': { weight: '10 TROY OZ', mint: 'BMCOINS MINT', purity: '.999 FINE SILVER' },
      'bar-100g': { weight: '100 GRAMS', mint: 'SUISSE ASSAY', purity: '.999 FINE SILVER' },
      'bar-1kg': { weight: '1000 G · 1 KG', mint: 'GERMANIA', purity: '.9999 PURE SILVER' },
      'bar-100oz': { weight: '100 TROY OZ', mint: 'COMEX VAULT', purity: '.999 FINE SILVER' },
    };
    const meta = labelMap[type] ?? labelMap['bar-10oz'];
    const isCast = type === 'bar-1kg' || type === 'bar-100oz';

    return (
      <svg viewBox="0 0 220 220" className={className} fill="none">
        <defs>
          <linearGradient id={`barBody-${uid}`} x1="40" y1="20" x2="180" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C828C" />
            <stop offset="28%" stopColor="#E9EDF2" />
            <stop offset="52%" stopColor="#A9B0BA" />
            <stop offset="78%" stopColor="#F5F7FA" />
            <stop offset="100%" stopColor="#787F8A" />
          </linearGradient>
          <linearGradient id={`barFace-${uid}`} x1="58" y1="36" x2="162" y2="184" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B1F28" />
            <stop offset="48%" stopColor="#2A303D" />
            <stop offset="100%" stopColor="#12151C" />
          </linearGradient>
          <linearGradient id={`barEdge-${uid}`} x1="50" y1="20" x2="170" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#9AA1AA" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.7" />
          </linearGradient>
        </defs>

        {/* Soft ambient shadow */}
        <ellipse cx="110" cy="196" rx="58" ry="10" fill="#000000" opacity="0.55" />

        {/* Outer bevelled silver ingot */}
        <rect
          x="52"
          y="24"
          width="116"
          height="168"
          rx={isCast ? 24 : 14}
          fill={`url(#barBody-${uid})`}
          stroke={`url(#barEdge-${uid})`}
          strokeWidth="1.5"
        />

        {/* Inner brushed recess */}
        <rect
          x="62"
          y="34"
          width="96"
          height="148"
          rx={isCast ? 18 : 9}
          fill={`url(#barFace-${uid})`}
          stroke="#C0C6CF"
          strokeOpacity="0.32"
          strokeWidth="1"
        />

        {/* Mint Hallmark Emblem */}
        <circle cx="110" cy="64" r="15" stroke="#E9EDF2" strokeWidth="1.4" strokeOpacity="0.85" />
        <text
          x="110"
          y="68"
          textAnchor="middle"
          fill="#E9EDF2"
          fontSize="11"
          fontWeight="700"
          fontFamily="Space Grotesk, sans-serif"
          letterSpacing="1"
        >
          BM
        </text>

        <text
          x="110"
          y="96"
          textAnchor="middle"
          fill="#C0C6CF"
          fontSize="8.5"
          fontWeight="600"
          letterSpacing="1.8"
          fontFamily="Space Grotesk, sans-serif"
        >
          {meta.mint}
        </text>

        <line x1="78" y1="108" x2="142" y2="108" stroke="#C0C6CF" strokeOpacity="0.25" />

        <text
          x="110"
          y="128"
          textAnchor="middle"
          fill="#F5F7FA"
          fontSize="12.5"
          fontWeight="700"
          letterSpacing="0.8"
          fontFamily="JetBrains Mono, monospace"
        >
          {meta.weight}
        </text>
        <text
          x="110"
          y="144"
          textAnchor="middle"
          fill="#C0C6CF"
          fontSize="7.8"
          fontWeight="600"
          letterSpacing="1.4"
          fontFamily="JetBrains Mono, monospace"
        >
          {meta.purity}
        </text>

        {/* Serial Plate */}
        <rect
          x="80"
          y="156"
          width="60"
          height="14"
          rx="3"
          fill="#0B0D12"
          stroke="#C0C6CF"
          strokeOpacity="0.3"
        />
        <text
          x="110"
          y="165.5"
          textAnchor="middle"
          fill="#9AA1AA"
          fontSize="6.8"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="1.1"
        >
          AG-048921
        </text>
      </svg>
    );
  }

  // Coin variants
  const coinMeta: Record<
    string,
    { top: string; center: string; sub: string; bottom: string; motif: 'eagle' | 'maple' | 'shield' | 'buffalo' | 'liberty' }
  > = {
    'eagle-coin': {
      top: 'LIBERTY · IN GOD WE TRUST',
      center: 'EAGLE',
      sub: '1 OZ FINE SILVER',
      bottom: 'UNITED STATES OF AMERICA · 2026',
      motif: 'eagle',
    },
    'maple-coin': {
      top: 'CANADA · 9999',
      center: 'MAPLE',
      sub: 'FINE SILVER 1 OZ',
      bottom: 'ARGENT PUR · 2026',
      motif: 'maple',
    },
    'britannia-coin': {
      top: 'BRITANNIA · 2026',
      center: '2 POUNDS',
      sub: '1 OZ 999 FINE SILVER',
      bottom: 'THE ROYAL MINT',
      motif: 'shield',
    },
    'buffalo-round': {
      top: 'ONE TROY OUNCE',
      center: 'BUFFALO',
      sub: '.999 FINE SILVER',
      bottom: 'LIBERTY · USA MINT',
      motif: 'buffalo',
    },
    'junk-silver': {
      top: 'UNITED STATES · PRE-1965',
      center: '90% AG',
      sub: 'CONSTITUTIONAL',
      bottom: 'HALF DOLLAR SERIES',
      motif: 'liberty',
    },
  };

  const c = coinMeta[type] ?? coinMeta['eagle-coin'];

  return (
    <svg viewBox="0 0 220 220" className={className} fill="none">
      <defs>
        <linearGradient id={`cRim-${uid}`} x1="25" y1="25" x2="195" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7E848E" />
          <stop offset="35%" stopColor="#F5F7FA" />
          <stop offset="58%" stopColor="#9AA1AA" />
          <stop offset="85%" stopColor="#E9EDF2" />
          <stop offset="100%" stopColor="#6D747E" />
        </linearGradient>
        <radialGradient id={`cFace-${uid}`} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#353B48" />
          <stop offset="48%" stopColor="#1B1F28" />
          <stop offset="100%" stopColor="#0E1117" />
        </radialGradient>
        <linearGradient id={`cGlyph-${uid}`} x1="65" y1="65" x2="155" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9AA1AA" />
          <stop offset="45%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#B8BFC9" />
        </linearGradient>
      </defs>

      <ellipse cx="110" cy="198" rx="56" ry="8" fill="#000000" opacity="0.55" />

      {/* Outer Coin Rim */}
      <circle cx="110" cy="108" r="82" fill={`url(#cRim-${uid})`} />
      {/* Reeded edge notches */}
      <circle
        cx="110"
        cy="108"
        r="78"
        fill="none"
        stroke="#0B0D12"
        strokeWidth="3"
        strokeDasharray="2.2 2.6"
        opacity="0.55"
      />
      {/* Recessed mirror field */}
      <circle cx="110" cy="108" r="72" fill={`url(#cFace-${uid})`} />
      <circle cx="110" cy="108" r="65" fill="none" stroke="#E9EDF2" strokeOpacity="0.22" strokeWidth="1" />

      {/* Radial mint lines */}
      <circle
        cx="110"
        cy="108"
        r="58"
        fill="none"
        stroke="#C0C6CF"
        strokeOpacity="0.14"
        strokeWidth="12"
        strokeDasharray="1 4"
      />

      {/* Top & bottom inscription */}
      <text
        x="110"
        y="57"
        textAnchor="middle"
        fill="#C0C6CF"
        fontSize="6.6"
        fontWeight="600"
        letterSpacing="1.6"
        fontFamily="Space Grotesk, sans-serif"
      >
        {c.top}
      </text>

      {/* Center bespoke emblem */}
      {c.motif === 'maple' ? (
        <path
          d="M110 72L115 86L129 82L123 95L135 101L122 108L125 117L113 114L112 128H108L107 114L95 117L98 108L85 101L97 95L91 82L105 86L110 72Z"
          fill={`url(#cGlyph-${uid})`}
          opacity="0.9"
        />
      ) : c.motif === 'eagle' ? (
        <path
          d="M72 95C84 88 96 86 110 76C124 86 136 88 148 95C136 98 128 101 120 108L128 121L110 116L92 121L100 108C92 101 84 98 72 95Z"
          fill={`url(#cGlyph-${uid})`}
          opacity="0.9"
        />
      ) : c.motif === 'shield' ? (
        <path
          d="M90 77H130V103C130 117 110 128 110 128C110 128 90 117 90 103V77ZM110 83V121M96 97H124"
          stroke={`url(#cGlyph-${uid})`}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <circle
          cx="110"
          cy="99"
          r="21"
          stroke={`url(#cGlyph-${uid})`}
          strokeWidth="2.5"
          fill="#202530"
        />
      )}

      <text
        x="110"
        y="142"
        textAnchor="middle"
        fill="#F5F7FA"
        fontSize="12"
        fontWeight="700"
        letterSpacing="2"
        fontFamily="Space Grotesk, sans-serif"
      >
        {c.center}
      </text>
      <text
        x="110"
        y="155"
        textAnchor="middle"
        fill="#C0C6CF"
        fontSize="7.2"
        fontWeight="600"
        letterSpacing="1.3"
        fontFamily="JetBrains Mono, monospace"
      >
        {c.sub}
      </text>
      <text
        x="110"
        y="169"
        textAnchor="middle"
        fill="#9AA1AA"
        fontSize="6"
        letterSpacing="1.2"
        fontFamily="Space Grotesk, sans-serif"
      >
        {c.bottom}
      </text>
    </svg>
  );
};
