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
    <section className="border-b border-slate-200 bg-slate-100/80 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Shop by Category
          </h2>

          {activeCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="rounded-full border border-teal-600/30 bg-teal-50 px-3.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-100 transition cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-5">
          {categories.map((cat, idx) => {
            const isSelected = activeCategory === cat.slug;
            const count = products.filter((p) => p.categorySlug === cat.slug).length;
            const visual = visualMap[cat.slug] ?? 'eagle-coin';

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
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className={`group relative flex flex-col items-center overflow-hidden rounded-3xl border p-5 text-center transition cursor-pointer ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/60 shadow-md shadow-teal-900/10'
                    : 'border-slate-200 bg-white hover:border-slate-300 shadow-xs hover:shadow-lg'
                }`}
              >
                {/* Metallic hover shimmer */}
                <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-slate-200/40 to-transparent animate-silver-shimmer" />
                </div>

                <ArrowUpRight
                  className={`absolute right-4 top-4 size-4 transition ${
                    isSelected
                      ? 'text-teal-600'
                      : 'text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                  }`}
                />

                {/* Visual Bullion Iconography */}
                <div className="relative z-10 mt-1 mb-3 size-24 sm:size-28 transition-transform duration-300 group-hover:scale-105">
                  <BullionArtwork type={visual} />
                </div>

                {/* Minimal Clear Title & Count */}
                <h3 className="relative z-10 font-display text-base sm:text-lg font-bold text-slate-900">
                  {cat.name}
                </h3>

                <span className="relative z-10 mt-1 font-mono text-[11px] font-medium text-teal-700">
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
