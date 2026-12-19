'use client';

import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { formatUsd } from '../../utils/pricing';
import { CartDrawer } from '../cart/CartDrawer';
import { FloatingWhatsAppAndEffects } from './FloatingWhatsApp';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export const StorefrontShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { cartCount, cartSubtotal, setIsCartOpen, setActiveCategory } = useStore();

  const handleSelectCategory = (slug: string) => {
    setActiveCategory(slug);
    const el = document.getElementById('featured-bullion');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-obsidian">
      <Navbar onSelectCategory={handleSelectCategory} />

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

