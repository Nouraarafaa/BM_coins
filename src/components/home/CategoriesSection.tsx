'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import type { BullionVisualType } from '../../types';
import { calculateProductUnitPrice, formatUsd } from '../../utils/pricing';
import { BullionArtwork } from '../bullion/BullionArtwork';

interface CategoriesSectionProps {
  activeCategory: string;
  onSelectCategory: (slug: string) => void;
}

const visualMap: Record<string, BullionVisualType> = {
  'silver-coins': 'eagle-coin',
  'silver-bars': 'bar-10oz',
  'silver-rounds': 'buffalo-round',
  'junk-silver': 'junk-silver',
};

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  const { categories, products, spot } = useStore();
  const [spotlightIdx, setSpotlightIdx] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Sync spotlight to selected category if user filters from navbar/footer
  const selectedIndex = categories.findIndex((c) => c.slug === activeCategory);
  const activeIdx = selectedIndex >= 0 ? selectedIndex : spotlightIdx;

  // Gently auto-tour the gallery every 4.5s unless paused or explicitly filtered
  useEffect(() => {
    if (isPaused || selectedIndex >= 0 || categories.length === 0) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % categories.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, selectedIndex, categories.length]);

  const handleStep = (dir: -1 | 1) => {
    if (categories.length === 0) return;
    const next = (activeIdx + dir + categories.length) % categories.length;
    setSpotlightIdx(next);
    if (selectedIndex >= 0) {
      onSelectCategory(categories[next].slug);
    }
  };

  return (
    <section
      className="border-b border-[#E6E4DF] bg-white py-12 sm:py-20 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-10 xl:px-16">
        {/* Header + Gallery Controls */}
        <div className="mb-7 sm:mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-burgundy">
              Curated Vault Gallery
            </span>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-obsidian">
              Shop by Category
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {activeCategory !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="border border-obsidian px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian hover:bg-obsidian hover:text-white transition cursor-pointer"
              >
                Show All
              </button>
            )}

            {/* Gallery Step Controls */}
            <div className="hidden lg:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="flex size-9 items-center justify-center border border-[#E6E4DF] bg-white text-obsidian hover:border-burgundy hover:text-burgundy transition cursor-pointer"
                aria-label="Previous category"
              >
                <ChevronLeft className="size-4" />
              </button>
              <div className="px-2.5 font-mono text-[11px] tracking-widest text-sterling">
                <span className="font-bold text-burgundy">
                  0{activeIdx + 1}
                </span>{' '}
                / 0{categories.length || 4}
              </div>
              <button
                type="button"
                onClick={() => handleStep(1)}
                className="flex size-9 items-center justify-center border border-[#E6E4DF] bg-white text-obsidian hover:border-burgundy hover:text-burgundy transition cursor-pointer"
                aria-label="Next category"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Kinetic Expandable Exhibition Gallery (Desktop flex-accordion, Mobile/Tablet 2-col grid) */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:flex lg:h-[360px] lg:gap-4">
          {categories.map((cat, idx) => {
            const isSelected = activeCategory === cat.slug;
            const isSpotlight = activeIdx === idx;
            const catProducts = products.filter((p) => p.categorySlug === cat.slug);
            const count = catProducts.length;
            const visual = visualMap[cat.slug] ?? 'eagle-coin';

            const minPrice = catProducts.reduce((min, p) => {
              const { unitPrice } = calculateProductUnitPrice(
                p,
                spot.priceUsdOz,
                1,
                spot.globalMarkupPercent
              );
              return min === 0 ? unitPrice : Math.min(min, unitPrice);
            }, 0);

            return (
              <motion.button
                key={cat.id}
                type="button"
                layout
                onMouseEnter={() => {
                  if (selectedIndex < 0) setSpotlightIdx(idx);
                }}
                onClick={() => {
                  setSpotlightIdx(idx);
                  onSelectCategory(isSelected ? 'all' : cat.slug);
                  document
                    .getElementById('featured-bullion')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                transition={{
                  layout: { type: 'spring', stiffness: 220, damping: 28 },
                }}
                className={`group relative flex flex-col justify-between overflow-hidden border p-3.5 sm:p-6 text-left transition-colors duration-300 cursor-pointer ${
                  isSelected
                    ? 'border-burgundy bg-burgundy-soft/55 lg:flex-[2.2]'
                    : isSpotlight
                    ? 'border-burgundy/60 bg-graphite lg:flex-[2.2]'
                    : 'border-[#E6E4DF] bg-graphite/65 hover:border-burgundy/50 hover:bg-burgundy-soft/25 lg:flex-1'
                }`}
              >
                {/* Animated Metallic Shimmer on Spotlight */}
                {isSpotlight && (
                  <motion.div
                    initial={{ x: '-120%' }}
                    animate={{ x: '220%' }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      repeatDelay: 2.2,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-20deg] bg-linear-to-r from-transparent via-white/55 to-transparent"
                  />
                )}

                {/* Top Exhibition Plaque */}
                <div className="relative z-10 flex items-center justify-between gap-1.5 sm:gap-2 w-full">
                  <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                    <span
                      className={`font-mono text-[10px] sm:text-[11px] font-bold tracking-widest ${
                        isSpotlight || isSelected ? 'text-burgundy' : 'text-sterling/70'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    {cat.badge && (
                      <span
                        className={`hidden sm:inline-block truncate px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] ${
                          isSelected
                            ? 'bg-burgundy text-white'
                            : isSpotlight
                            ? 'bg-obsidian text-white'
                            : 'bg-white text-sterling border border-[#E6E4DF]'
                        }`}
                      >
                        {cat.badge}
                      </span>
                    )}
                  </div>

                  <ArrowUpRight
                    className={`size-4 shrink-0 transition-transform duration-300 ${
                      isSpotlight || isSelected
                        ? 'text-burgundy translate-x-0.5 -translate-y-0.5'
                        : 'text-sterling/45 group-hover:text-burgundy'
                    }`}
                  />
                </div>

                {/* Center Stage: Levitating Bullion Piece + Spotlight Pedestal */}
                <div
                  className={`relative z-10 my-2.5 sm:my-4 flex items-center ${
                    isSpotlight
                      ? 'lg:flex-row lg:justify-between lg:gap-6 flex-col justify-center'
                      : 'flex-col justify-center'
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    {/* Soft gallery spotlight halo */}
                    <div
                      className={`pointer-events-none absolute rounded-full blur-2xl transition-opacity duration-500 ${
                        isSpotlight || isSelected
                          ? 'size-24 sm:size-36 bg-burgundy/12 opacity-100'
                          : 'size-20 sm:size-24 bg-obsidian/5 opacity-0 group-hover:opacity-100'
                      }`}
                    />

                    <motion.div
                      animate={{
                        y: isSpotlight ? [-4, 4, -4] : [0, -4, 0],
                        rotate: isSpotlight ? [0, 1.5, 0, -1.5, 0] : 0,
                      }}
                      transition={{
                        duration: isSpotlight ? 4.2 : 5,
                        delay: idx * 0.45,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className={`relative transition-all duration-500 ${
                        isSpotlight
                          ? 'size-20 sm:size-32 lg:size-40'
                          : 'size-20 sm:size-28 group-hover:scale-106'
                      }`}
                    >
                      <BullionArtwork type={visual} />
                    </motion.div>
                  </div>

                  {/* Expanded Editorial Details (visible in Spotlight on desktop, always subtle on mobile) */}
                  <AnimatePresence initial={false}>
                    {isSpotlight && (
                      <motion.div
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.3 }}
                        className="hidden lg:flex flex-1 flex-col items-start text-left"
                      >
                        <p className="text-sm text-sterling leading-relaxed line-clamp-3">
                          {cat.description}
                        </p>

                        {minPrice > 0 && (
                          <div className="mt-4 flex items-baseline gap-2 border-t border-[#E6E4DF] pt-3 w-full">
                            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sterling">
                              Starting From
                            </span>
                            <span className="font-mono text-sm font-bold text-obsidian">
                              {formatUsd(minPrice)}
                            </span>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Bottom Title + Gallery Progress Bar */}
                <div className="relative z-10 w-full">
                  <div className="flex items-end justify-between gap-2 sm:gap-3">
                    <div className="min-w-0">
                      <h3 className="font-serif-display text-base sm:text-xl lg:text-2xl font-semibold text-obsidian leading-tight">
                        {cat.name}
                      </h3>
                      <span className="mt-0.5 sm:mt-1 block font-mono text-[10px] sm:text-[11px] font-medium text-burgundy">
                        {count} {count === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <span
                      className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] transition ${
                        isSpotlight || isSelected
                          ? 'text-burgundy opacity-100'
                          : 'text-sterling opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <span>{isSelected ? 'Filtered' : 'Explore'}</span>
                      <ArrowRight className="size-3" />
                    </span>
                  </div>

                  {/* Subtle Gallery Auto-Tour Progress Line */}
                  <div className="mt-3 h-0.5 w-full overflow-hidden bg-[#E6E4DF]">
                    {isSpotlight && !isPaused && selectedIndex < 0 ? (
                      <motion.div
                        key={`prog-${activeIdx}`}
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 4.5, ease: 'linear' }}
                        className="h-full bg-burgundy"
                      />
                    ) : (
                      <div
                        className={`h-full transition-all duration-300 ${
                          isSelected || isSpotlight ? 'w-full bg-burgundy' : 'w-0'
                        }`}
                      />
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
