'use client';

import React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import heroSilverCoinsImg from '../../assets/image.png';
import { useStore } from '../../context/storeContextDef';
import { BrandCoinMark } from '../brand/BrandLogo';
import { RollingNumber } from '../ui/RollingNumber';

/**
 * Luxury Editorial Silver Coin Macro Showcase.
 * Pairs photorealistic macro bullion photography with subtle 3D pointer tilt,
 * periodic silver shimmer, and a floating BMcoins hallmark seal.
 */
export const HeroCoin3D: React.FC = () => {
  const { spot } = useStore();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springCfg = { stiffness: 150, damping: 22, mass: 0.8 };
  const rotateY = useSpring(useTransform(mouseX, [-220, 220], [-6, 6]), springCfg);
  const rotateX = useSpring(useTransform(mouseY, [-220, 220], [6, -6]), springCfg);
  const sealX = useSpring(useTransform(mouseX, [-220, 220], [-10, 10]), springCfg);
  const sealY = useSpring(useTransform(mouseY, [-220, 220], [-8, 8]), springCfg);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - (rect.left + rect.width / 2));
    mouseY.set(e.clientY - (rect.top + rect.height / 2));
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1200 }}
      className="relative py-2 sm:py-4 select-none"
    >
      {/* Floating BMcoins Mint Seal */}
      <motion.div
        style={{ x: sealX, y: sealY }}
        animate={{ rotate: [0, 8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-2 left-2 sm:-top-2 sm:-left-5 z-20 rounded-full bg-white p-1 sm:p-1.5 shadow-xl border border-[#E6E4DF]"
      >
        <BrandCoinMark size={44} className="sm:hidden" />
        <BrandCoinMark size={56} className="hidden sm:block" />
      </motion.div>

      {/* Main Editorial Framed Photo */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="group relative overflow-hidden border border-[#E6E4DF] bg-white p-2.5 sm:p-3 shadow-[0_30px_70px_-24px_rgba(17,17,17,0.2)]"
      >
        <div className="relative aspect-4/3 max-h-[60vh] w-full overflow-hidden bg-graphite">
          <motion.img
            src={heroSilverCoinsImg.src}
            alt="American Silver Eagle, Morgan dollar coins, and a 999.0 fine silver bar"
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="size-full object-cover transition-transform duration-700 group-hover:scale-104"
          />

          {/* Subtle Diagonal Metallic Light Sweep */}
          <motion.div
            animate={{ x: ['-130%', '230%'] }}
            transition={{
              duration: 3.8,
              repeat: Infinity,
              repeatDelay: 3.2,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-22deg] bg-linear-to-r from-transparent via-white/25 to-transparent"
          />
        </div>

        {/* Clean Editorial Caption Strip */}
        <div className="flex items-center justify-between gap-3 px-1.5 sm:px-2 pt-2.5 sm:pt-3 pb-1">
          <div className="min-w-0">
            <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.2em] sm:tracking-[0.22em] text-burgundy">
              999.9 Fine Bullion
            </span>
            <span className="block truncate font-serif-display text-base sm:text-lg font-semibold text-obsidian">
              Sovereign Silver Collection
            </span>
          </div>

          <div className="shrink-0 text-right">
            <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-sterling">
              Spot Index
            </span>
            <RollingNumber
              value={spot.priceUsdOz}
              suffix="/oz"
              className="text-sm font-bold text-obsidian"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};
