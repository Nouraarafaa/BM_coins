import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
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
    <section id="featured-bullion" className="border-b border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              <SlidersHorizontal className="size-3.5" /> Live Inventory
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Featured Bullion &amp; Best Sellers
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                id="bullion-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search Eagles, 10 oz, Maple..."
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
              <ArrowUpDown className="size-3.5 text-teal-600" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none cursor-pointer"
                aria-label="Sort products"
              >
                <option value="featured" className="bg-white">
                  Best Sellers
                </option>
                <option value="lowest_premium" className="bg-white">
                  Lowest Premium / oz
                </option>
                <option value="price_asc" className="bg-white">
                  Price: Low to High
                </option>
                <option value="price_desc" className="bg-white">
                  Price: High to Low
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mb-7 flex flex-wrap items-center gap-2">
          {filterPills.map((pill) => {
            const active = activeCategory === pill.slug;
            return (
              <button
                key={pill.slug}
                type="button"
                onClick={() => onSelectCategory(pill.slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              No silver products match your filter.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search or switching back to All Silver.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onSearchChange('');
              }}
              className="mt-4 rounded-full bg-slate-900 px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
