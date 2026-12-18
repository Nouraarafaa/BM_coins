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
    <div className="relative z-50 border-b border-slate-200 bg-slate-100/95 backdrop-blur-md text-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        {/* Live Spot Reading */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2">
            <span className="relative flex size-2">
              {!isLivePaused && !spot.isFrozen && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-75" />
              )}
              <span
                className={`relative inline-flex size-2 rounded-full ${
                  spot.isFrozen
                    ? 'bg-amber-500'
                    : isLivePaused
                    ? 'bg-slate-400'
                    : 'bg-teal-600'
                }`}
              />
            </span>
            <span className="font-display font-semibold uppercase tracking-wider text-slate-700">
              Silver Spot <span className="text-slate-400">(XAG/USD)</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <RollingNumber
              value={spot.priceUsdOz}
              suffix="/oz"
              className="text-sm font-bold text-slate-900"
            />
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono font-medium tabular-nums ${
                isUp
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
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

          <span className="hidden md:inline-flex items-center gap-1.5 text-slate-500 font-mono">
            <Activity className="size-3 text-teal-600" />
            Updated {secondsAgo}s ago
          </span>
        </div>

        {/* Interactive Mock Market Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-600 shadow-2xs">
            <span className="mr-1 text-slate-400">Mock Feed:</span>
            <button
              type="button"
              onClick={() => simulateSpotTick(0.25)}
              title="Simulate +$0.25 silver spike"
              className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
            >
              <TrendingUp className="size-3" /> +$0.25
            </button>
            <button
              type="button"
              onClick={() => simulateSpotTick(-0.25)}
              title="Simulate -$0.25 silver dip"
              className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-rose-700 hover:bg-rose-50 transition cursor-pointer"
            >
              <TrendingDown className="size-3" /> -$0.25
            </button>
            <button
              type="button"
              onClick={toggleLivePaused}
              title={isLivePaused ? 'Resume live ticks' : 'Pause live ticks'}
              className="ml-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              {isLivePaused ? <Play className="size-3" /> : <Pause className="size-3" />}
            </button>
          </div>

          <a
            href="#spot-hub"
            onClick={handleSpotHubJump}
            className="hidden lg:inline-flex items-center gap-1 rounded-full border border-teal-600/25 bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-700 hover:bg-teal-100 transition"
          >
            Live Chart &amp; Calculator
          </a>
        </div>
      </div>
    </div>
  );
};
