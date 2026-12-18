import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Activity, ArrowDownRight, ArrowUpRight, Pause, Play, TrendingDown, TrendingUp } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { RollingNumber } from '../ui/RollingNumber';

export const SpotTickerBar: React.FC = () => {
  const {
    spot,
    secondsAgo,
    isLivePaused,
    toggleLivePaused,
    simulateSpotTick,
  } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSpotHubJump = (e: React.MouseEvent) => {
    if (location.pathname !== '/') {
      e.preventDefault();
      navigate('/');
      window.setTimeout(() => {
        document.getElementById('spot-hub')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  const isUp = spot.changeUsd >= 0;

  return (
    <div className="relative z-50 border-b border-white/10 bg-[#07090D]/95 backdrop-blur-md text-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        {/* Live Spot Reading */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2">
            <span className="relative flex size-2">
              {!isLivePaused && !spot.isFrozen && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2DE1C2] opacity-75" />
              )}
              <span
                className={`relative inline-flex size-2 rounded-full ${
                  spot.isFrozen
                    ? 'bg-amber-400'
                    : isLivePaused
                    ? 'bg-[#C0C6CF]/50'
                    : 'bg-[#2DE1C2]'
                }`}
              />
            </span>
            <span className="font-display font-semibold uppercase tracking-wider text-[#C0C6CF]">
              Silver Spot <span className="text-[#C0C6CF]/50">(XAG/USD)</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <RollingNumber
              value={spot.priceUsdOz}
              suffix="/oz"
              className="text-sm font-bold text-[#F5F7FA]"
            />
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono font-medium tabular-nums ${
                isUp
                  ? 'bg-[#22C55E]/15 text-[#22C55E]'
                  : 'bg-[#EF4444]/15 text-[#EF4444]'
              }`}
            >
              {isUp ? (
                <ArrowUpRight className="size-3.5" />
              ) : (
                <ArrowDownRight className="size-3.5" />
              )}
              {isUp ? '+' : ''}
              {spot.changeUsd.toFixed(2)} ({isUp ? '+' : ''}
              {spot.changePercent.toFixed(2)}%)
            </span>
          </div>

          <span className="hidden md:inline-flex items-center gap-1.5 text-[#C0C6CF]/60 font-mono">
            <Activity className="size-3 text-[#2DE1C2]" />
            Updated {secondsAgo}s ago
          </span>
        </div>

        {/* Interactive Mock Market Controls + US Notice */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 rounded-full border border-white/10 bg-[#1A1D24]/80 px-2 py-0.5 text-[11px] text-[#C0C6CF]/80">
            <span className="mr-1 text-[#C0C6CF]/55">Mock Feed:</span>
            <button
              type="button"
              onClick={() => simulateSpotTick(0.25)}
              title="Simulate +$0.25 silver spike"
              className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[#22C55E] hover:bg-[#22C55E]/15 transition cursor-pointer"
            >
              <TrendingUp className="size-3" /> +$0.25
            </button>
            <button
              type="button"
              onClick={() => simulateSpotTick(-0.25)}
              title="Simulate -$0.25 silver dip"
              className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[#EF4444] hover:bg-[#EF4444]/15 transition cursor-pointer"
            >
              <TrendingDown className="size-3" /> -$0.25
            </button>
            <button
              type="button"
              onClick={toggleLivePaused}
              title={isLivePaused ? 'Resume live ticks' : 'Pause live ticks'}
              className="ml-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[#E9EDF2] hover:bg-white/10 transition cursor-pointer"
            >
              {isLivePaused ? <Play className="size-3" /> : <Pause className="size-3" />}
            </button>
          </div>

          <a
            href="#spot-hub"
            onClick={handleSpotHubJump}
            className="hidden lg:inline-flex items-center gap-1 rounded-full border border-[#2DE1C2]/30 bg-[#2DE1C2]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#2DE1C2] hover:bg-[#2DE1C2]/20 transition"
          >
            Live Chart & Calculator
          </a>
        </div>
      </div>
    </div>
  );
};
