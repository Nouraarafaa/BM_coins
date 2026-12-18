'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search, X } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { calculateProductUnitPrice, getLowestPremiumOverSpot } from '../../utils/pricing';
import { ProductCard } from './ProductCard';

interface FeaturedBullionSectionProps {
  activeCategory: string;
  onSelectCategory: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

type SortOption = 'featured' | 'lowest_premium' | 'price_asc' | 'price_desc';

export const FeaturedBullionSection: React.FC<FeaturedBullionSectionProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}) => {
  const { products, categories, spot } = useStore();
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      const catMatch =
        activeCategory === 'all' ||
        p.categorySlug === activeCategory ||
        p.categoryId === activeCategory ||
        categories.some(
          (parent) =>
            parent.slug === activeCategory &&
            parent.children?.some((c) => c.slug === p.categorySlug || c.id === p.categoryId)
        );

      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);

      return catMatch && searchMatch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'lowest_premium') {
        return (
          getLowestPremiumOverSpot(a, spot.priceUsdOz) -
          getLowestPremiumOverSpot(b, spot.priceUsdOz)
        );
      }
      if (sortBy === 'price_asc' || sortBy === 'price_desc') {
        const pa = calculateProductUnitPrice(a, spot.priceUsdOz, 1).unitPrice;
        const pb = calculateProductUnitPrice(b, spot.priceUsdOz, 1).unitPrice;
        return sortBy === 'price_asc' ? pa - pb : pb - pa;
      }
      return Number(b.isBestSeller) - Number(a.isBestSeller);
    });
  }, [products, categories, activeCategory, searchQuery, sortBy, spot.priceUsdOz]);

  const filterPills = useMemo(() => {
    const all = [{ slug: 'all', label: 'All Silver' }];
    const main = categories.map((c) => ({ slug: c.slug, label: c.name }));
    return [...all, ...main];
  }, [categories]);

  return (
    <section id="featured-bullion" className="border-b border-[#E6E4DF] bg-graphite py-12 sm:py-20">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-10 xl:px-16">
        <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-burgundy">
              Most Collected
            </span>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-obsidian">
              Signature Silver Bullion
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-sterling" />
              <input
                id="bullion-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search Eagles, 10 oz, Maple..."
                className="w-full border border-[#DCDAD3] bg-white py-2.5 pl-10 pr-8 text-xs text-obsidian placeholder:text-sterling/60 focus:border-obsidian focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sterling hover:text-obsidian cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-1.5 border border-[#DCDAD3] bg-white px-3.5 py-2.5 sm:py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-sterling sm:text-obsidian">
                <ArrowUpDown className="size-3.5 text-obsidian" />
                <span className="sm:hidden text-[11px] uppercase tracking-wider">Sort:</span>
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-xs font-medium text-obsidian focus:outline-none cursor-pointer"
                aria-label="Sort products"
              >
                <option value="featured">Best Sellers</option>
                <option value="lowest_premium">Lowest Premium / oz</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="no-scrollbar mb-7 sm:mb-8 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {filterPills.map((pill) => {
            const active = activeCategory === pill.slug;
            return (
              <button
                key={pill.slug}
                type="button"
                onClick={() => onSelectCategory(pill.slug)}
                className={`shrink-0 px-3.5 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition cursor-pointer ${
                  active
                    ? 'bg-obsidian border border-obsidian text-white'
                    : 'border border-[#DCDAD3] bg-white text-sterling hover:border-burgundy hover:text-obsidian'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="border border-[#E6E4DF] bg-white p-12 text-center">
            <p className="font-serif-display text-2xl font-semibold text-obsidian">
              No silver products match your filter.
            </p>
            <p className="mt-1 text-xs text-sterling">
              Try clearing your search or switching back to All Silver.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onSearchChange('');
              }}
              className="mt-5 bg-obsidian px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-5 lg:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
