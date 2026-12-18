'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { RollingNumber } from '../ui/RollingNumber';
import { HeroCoin3D } from './HeroCoin3D';

export const HeroSection: React.FC = () => {
  const { spot } = useStore();
  const isUp = spot.changeUsd >= 0;

  return (
    <section
      id="top"
      className="flex min-h-[calc(100svh-6.5rem)] sm:min-h-[calc(100svh-7rem)] items-center bg-graphite py-8 sm:py-12 overflow-hidden"
    >
      <div className="mx-auto grid w-full max-w-[1600px] items-center gap-8 px-4 sm:gap-10 sm:px-10 lg:grid-cols-12 lg:gap-12 xl:px-16">
        {/* Left: Artsy-style Luxury Editorial Typography */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] sm:tracking-[0.26em] text-burgundy">
            999.9 Fine Silver Collection
          </p>

          <h1 className="mt-3 sm:mt-4 font-serif-display text-[2.65rem] font-semibold tracking-tight text-obsidian sm:text-6xl lg:text-7xl leading-[0.98]">
            Timeless Silver,
            <br />
            <span className="italic font-medium burgundy-gradient-text">
              Priced Live.
            </span>
          </h1>

          <p className="mt-4 sm:mt-5 max-w-md text-sm sm:text-base text-sterling leading-relaxed">
            Curated sovereign coins, minted bars, and collectible rounds updated every moment directly off the live global spot price.
          </p>

          {/* Boutique Rectangular CTA */}
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-6">
            <motion.a
              href="#featured-bullion"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 bg-obsidian px-7 py-3.5 sm:px-8 sm:py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-burgundy"
            >
              <span>Shop Silver</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </motion.a>
          </div>

          {/* Minimal Live Spot Readout */}
          <div className="mt-7 sm:mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#DCDAD3] pt-4 sm:pt-5 sm:inline-flex">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-sterling">
                Live Spot (XAG)
              </span>
              <RollingNumber
                value={spot.priceUsdOz}
                suffix="/oz"
                className="mt-0.5 text-xl font-bold text-obsidian"
              />
            </div>

            <div className="h-8 w-px bg-[#DCDAD3]" />

            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-sterling">
                24H Change
              </span>
              <span
                className={`mt-0.5 block font-mono text-sm font-semibold ${
                  isUp ? 'text-spot-up' : 'text-spot-down'
                }`}
              >
                {isUp ? '+' : ''}
                {spot.changeUsd.toFixed(2)} ({isUp ? '+' : ''}
                {spot.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right: Creative Animated Multi-Coin Sculptural Composition */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 flex justify-center lg:justify-end"
        >
          <div className="w-full max-w-xl xl:max-w-[680px]">
            <HeroCoin3D />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
