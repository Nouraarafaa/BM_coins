import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { RollingNumber } from '../ui/RollingNumber';
import { HeroCoin3D } from './HeroCoin3D';

export const HeroSection: React.FC = () => {
  const { spot } = useStore();
  const isUp = spot.changeUsd >= 0;

  return (
    <section
      id="top"
      className="border-b border-slate-200 bg-linear-to-b from-white to-[#F8FAFC] py-14 sm:py-20"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left: Clear Headline + Real-Time Pricing */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          {/* Real-Time Spot Readout */}
          <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-teal-600" />
            </span>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Live Silver Spot
              </span>
              <RollingNumber
                value={spot.priceUsdOz}
                suffix="/oz"
                className="text-lg font-bold text-slate-900"
              />
              <span
                className={`inline-flex items-center gap-0.5 font-mono text-xs font-semibold ${
                  isUp ? 'text-emerald-600' : 'text-rose-600'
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
          </div>

          {/* Simple Bold Headline */}
          <h1 className="mt-7 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl leading-[1.05]">
            Real Silver.
            <br />
            <span className="silver-gradient-text">Live Market Prices.</span>
          </h1>

          <p className="mt-4 max-w-lg text-base sm:text-lg text-slate-600">
            Investment-grade coins and bars priced automatically every second off live XAG/USD spot.
          </p>

          {/* Clean CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <motion.a
              href="#featured-bullion"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex items-center gap-2.5 rounded-full bg-slate-900 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/15 transition hover:bg-teal-700"
            >
              <span>Shop Silver</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </motion.a>

            <a
              href="#spot-hub"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:border-slate-300 hover:text-slate-900 transition"
            >
              Live Chart &amp; Calculator
            </a>
          </div>
        </motion.div>

        {/* Right: Clean Animated 3D Silver Coin */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <HeroCoin3D />
        </motion.div>
      </div>
    </section>
  );
};
