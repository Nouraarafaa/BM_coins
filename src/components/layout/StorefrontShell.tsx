'use client';

import React from 'react';
import { AlertTriangle, RefreshCw, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { formatUsd } from '../../utils/pricing';
import { CartDrawer } from '../cart/CartDrawer';
import { FloatingWhatsAppAndEffects } from './FloatingWhatsApp';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export const StorefrontShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    cartCount,
    cartSubtotal,
    setIsCartOpen,
    setActiveCategory,
    catalogError,
    refreshLivePrices,
  } = useStore();

  const handleSelectCategory = (slug: string) => {
    setActiveCategory(slug);
    const el = document.getElementById('featured-bullion');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-obsidian">
      <Navbar onSelectCategory={handleSelectCategory} />

      {catalogError && (
        <div
          role="alert"
          className="border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-amber-900"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0 text-amber-700" />
              {catalogError}
            </span>
            <button
              type="button"
              onClick={() => void refreshLivePrices()}
              className="inline-flex items-center gap-1.5 border border-amber-700/40 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-900 hover:bg-amber-100 transition cursor-pointer"
            >
              <RefreshCw className="size-3" />
              Retry
            </button>
          </div>
        </div>
      )}

      <main>{children}</main>

      <Footer />
      <CartDrawer />
      <FloatingWhatsAppAndEffects />

      {/* Mobile Sticky Cart CTA (PRD Section 7.2) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E4DF] bg-white/95 px-4 py-2.5 backdrop-blur-xl sm:hidden">
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="flex w-full items-center justify-between bg-obsidian px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          <span className="inline-flex items-center gap-2">
            <ShoppingBag className="size-4" />
            View Bag ({cartCount})
          </span>
          <span className="font-mono">{formatUsd(cartSubtotal)}</span>
        </button>
      </div>
    </div>
  );
};

