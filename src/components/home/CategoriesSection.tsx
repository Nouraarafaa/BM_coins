'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import type { BullionVisualType } from '../../types';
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
  const { categories, products } = useStore();

  return (
    <section className="border-b border-[#E6E4DF] bg-white py-12 sm:py-20">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-10 xl:px-16">
        <div className="mb-8 sm:mb-10 flex items-end justify-between gap-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-burgundy">
              Curated Edit
            </span>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-obsidian">
              Shop by Category
            </h2>
          </div>

          {activeCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="border border-obsidian px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian hover:bg-obsidian hover:text-white transition cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {categories.map((cat, idx) => {
            const isSelected = activeCategory === cat.slug;
            const count =
              typeof cat.productCount === 'number'
                ? cat.productCount
                : products.filter((p) => p.categorySlug === cat.slug).length;
            const visual = cat.visualType ?? visualMap[cat.slug] ?? 'eagle-coin';

            return (
              <motion.button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelectCategory(isSelected ? 'all' : cat.slug);
                  document
                    .getElementById('featured-bullion')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className={`group relative flex flex-col items-center overflow-hidden border p-4 sm:p-7 text-center transition cursor-pointer ${
                  isSelected
                    ? 'border-burgundy bg-burgundy-soft/55'
                    : 'border-[#E6E4DF] bg-graphite/70 hover:border-burgundy/60 hover:bg-burgundy-soft/30'
                }`}
              >
                {/* Metallic hover shimmer */}
                <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-white/55 to-transparent animate-silver-shimmer" />
                </div>

                <ArrowUpRight
                  className={`absolute right-3 top-3 sm:right-4 sm:top-4 size-4 transition ${
                    isSelected
                      ? 'text-burgundy'
                      : 'text-sterling/45 group-hover:text-burgundy group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                  }`}
                />

                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{
                    duration: 4.5,
                    delay: idx * 0.45,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="relative z-10 mt-2 mb-4 size-20 sm:size-28 transition-transform duration-500 group-hover:scale-106 flex items-center justify-center"
                >
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <BullionArtwork type={visual} />
                  )}
                </motion.div>

                <h3 className="relative z-10 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-obsidian">
                  {cat.name}
                </h3>

                <span className="relative z-10 mt-1.5 font-mono text-[11px] font-medium text-burgundy">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
