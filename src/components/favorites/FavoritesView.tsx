'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ChevronRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { ProductCard } from '../home/ProductCard';

export const FavoritesView: React.FC = () => {
  const { products, favorites, addToCart, clearFavorites, setIsCartOpen, showToast } =
    useStore();

  const favoriteProducts = useMemo(
    () => products.filter((p) => favorites.includes(p.id)),
    [products, favorites]
  );

  const handleAddAllToBag = () => {
    const orderable = favoriteProducts.filter((p) => p.isOrderable);
    const skippedCount = favoriteProducts.length - orderable.length;

    orderable.forEach((p) => {
      addToCart(p.id, 1);
    });

    if (orderable.length > 0) {
      setIsCartOpen(true);
    }

    if (skippedCount > 0) {
      showToast(
        `Skipped ${skippedCount} unavailable item${skippedCount === 1 ? '' : 's'} (Out of Stock / Coming Soon).`
      );
    }
  };

  return (
    <div className="min-h-[calc(100svh-12rem)] bg-graphite">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-10 sm:py-14 xl:px-16">
        {/* Breadcrumb */}
        <nav className="mb-6 sm:mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-sterling">
          <Link href="/" className="hover:text-obsidian transition">
            Home
          </Link>
          <ChevronRight className="size-3.5 text-[#C4C1BA]" />
          <span className="font-semibold text-obsidian">Favourites</span>
        </nav>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 border-b border-[#E6E4DF] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-burgundy">
              Saved Collection
            </span>
            <h1 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-obsidian">
              Your Favourites
              <span className="ml-3 font-mono text-base font-medium text-sterling">
                ({favoriteProducts.length})
              </span>
            </h1>
          </div>

          {favoriteProducts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleAddAllToBag}
                className="inline-flex items-center gap-2 bg-obsidian px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-burgundy transition cursor-pointer"
              >
                <ShoppingBag className="size-3.5" />
                <span>Add All to Bag</span>
              </button>

              <button
                type="button"
                onClick={clearFavorites}
                className="inline-flex items-center gap-1.5 border border-[#DCDAD3] bg-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sterling hover:border-spot-down hover:text-spot-down transition cursor-pointer"
              >
                <Trash2 className="size-3.5" />
                <span>Clear</span>
              </button>
            </div>
          )}
        </div>

        {/* Grid or Empty State */}
        {favoriteProducts.length === 0 ? (
          <div className="border border-[#E6E4DF] bg-white px-6 py-16 text-center sm:py-20">
            <Heart className="mx-auto size-7 text-burgundy/70" />
            <h2 className="mt-3 font-serif-display text-2xl font-semibold text-obsidian">
              No favourites yet
            </h2>
            <Link
              href="/"
              className="mt-6 inline-flex items-center justify-center bg-obsidian px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-burgundy transition"
            >
              Shop Silver
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-5 lg:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {favoriteProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

