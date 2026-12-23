'use client';

import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { formatUsd, GRAMS_PER_TROY_OZ, TROY_OZ_PER_KG } from '../../utils/pricing';
import { RollingNumber } from '../ui/RollingNumber';

export const SpotTickerBar: React.FC = () => {
  const { spot, secondsAgo, isLivePaused } = useStore();

  const isUp = spot.changeUsd >= 0;

  const renderTrack = (keyPrefix: string) => (
    <div
      key={keyPrefix}
      className="flex shrink-0 items-center gap-7 pr-7"
      aria-hidden={keyPrefix === 'dup'}
    >
      <div className="flex items-center gap-2">
        <span className="relative flex size-1.5">
          {!isLivePaused && !spot.isFrozen && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-burgundy-light opacity-80" />
          )}
          <span className="relative inline-flex size-1.5 rounded-full bg-burgundy-light" />
        </span>
        <span className="uppercase tracking-[0.2em] text-burgundy-light font-semibold">
          Silver Spot (XAG/USD)
        </span>
        {spot.isFrozen && (
          <span className="border border-amber-400/50 bg-amber-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-amber-300">
            Price Frozen
          </span>
        )}
        <RollingNumber
          value={spot.priceUsdOz}
          suffix="/oz"
          flashOnChange={false}
          className="text-xs font-semibold text-white"
        />
        <span
          className={`inline-flex items-center gap-0.5 font-mono text-[11px] tabular-nums ${
            isUp ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {isUp ? (
            <ArrowUpRight className="size-3" />
          ) : (
            <ArrowDownRight className="size-3" />
          )}
          {isUp ? '+' : ''}
          {spot.changeUsd.toFixed(2)} ({isUp ? '+' : ''}
          {spot.changePercent.toFixed(2)}%)
        </span>
      </div>

      <span className="size-1 rounded-full bg-burgundy-light" />
      <span className="uppercase tracking-[0.2em] text-white/70">
        .9999 Fine Silver
      </span>

      <span className="size-1 rounded-full bg-burgundy-light" />
      <span className="uppercase tracking-[0.2em] text-white/70">
        Sovereign &amp; LBMA Minted
      </span>

      <span className="size-1 rounded-full bg-burgundy-light" />
      <span className="font-mono uppercase tracking-[0.16em] text-white/60">
        Gram {formatUsd(spot.priceUsdGram ?? spot.priceUsdOz / GRAMS_PER_TROY_OZ)} · Kilo {formatUsd(spot.priceUsdKg ?? spot.priceUsdOz * TROY_OZ_PER_KG)}
      </span>

      <span className="size-1 rounded-full bg-burgundy-light" />
      <span className="uppercase tracking-[0.2em] text-white/70">
        Insured US Delivery
      </span>

      <span className="size-1 rounded-full bg-burgundy-light" />
      <span className="font-mono text-[10px] tracking-wider text-white/50 uppercase">
        Updated {secondsAgo}s ago
      </span>

      <span className="size-1 rounded-full bg-burgundy-light" />
    </div>
  );

  return (
    <div className="relative z-10 border-y border-obsidian bg-obsidian text-white text-[11px]">
      <div className="relative w-full overflow-hidden py-2.5">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-linear-to-r from-obsidian to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-linear-to-l from-obsidian to-transparent" />

        <div className="flex w-max animate-ticker-marquee whitespace-nowrap">
          {renderTrack('main')}
          {renderTrack('dup')}
        </div>
      </div>
    </div>
  );
};
