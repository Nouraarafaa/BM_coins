'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { BrandLogo } from '../brand/BrandLogo';

interface NavbarProps {
  onSelectCategory?: (slug: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onSelectCategory,
}) => {
  const { categories, cartCount, favoritesCount, setIsCartOpen } = useStore();
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleCategoryClick = (slug: string) => {
    setHoveredCat(null);
    setMobileOpen(false);
    if (pathname !== '/') {
      router.push(`/?category=${slug}`);
      return;
    }
    if (onSelectCategory) {
      onSelectCategory(slug);
    } else {
      const el = document.getElementById('featured-bullion');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E4DF] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 sm:h-18 w-full max-w-[1600px] items-center justify-between px-4 sm:px-10 xl:px-16">
        {/* Left: Brand */}
        <Link href="/" className="focus:outline-none">
          <BrandLogo />
        </Link>

        {/* Center: Tracked-out Uppercase Boutique Navigation */}
        <nav
          className="hidden lg:flex items-center gap-6"
          aria-label="Primary bullion categories"
        >
          {categories.map((cat) => {
            const hasChildren = Boolean(cat.children && cat.children.length > 0);
            const isHovered = hoveredCat === cat.id;

            return (
              <div
                key={cat.id}
                className="relative"
                onMouseEnter={() => setHoveredCat(cat.id)}
                onMouseLeave={() => setHoveredCat(null)}
              >
                <button
                  type="button"
                  onClick={() => handleCategoryClick(cat.slug)}
                  className="inline-flex items-center gap-1 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian/75 hover:text-burgundy transition cursor-pointer"
                >
                  <span>{cat.name}</span>
                  {hasChildren && (
                    <ChevronDown
                      className={`size-3 transition-transform duration-200 ${
                        isHovered ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </button>

                <AnimatePresence>
                  {hasChildren && isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full pt-2 w-60"
                    >
                      <div className="border border-[#E6E4DF] bg-white p-2 shadow-xl">
                        <div className="space-y-0.5">
                          {cat.children?.map((child) => (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => handleCategoryClick(child.slug)}
                              className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-graphite transition cursor-pointer"
                            >
                              <span className="text-xs font-medium text-obsidian">
                                {child.name}
                              </span>
                              {typeof child.productCount === 'number' && (
                                <span className="text-[11px] font-mono text-sterling">
                                  {child.productCount}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Right: Minimal Boutique Icons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/favourites"
            className="relative inline-flex size-9 items-center justify-center text-obsidian hover:opacity-65 transition"
            aria-label="View favourites"
          >
            <Heart
              className={`size-4.5 stroke-[1.75] ${
                favoritesCount > 0 ? 'fill-burgundy text-burgundy' : 'text-obsidian'
              }`}
            />
            {favoritesCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 inline-flex size-4 items-center justify-center rounded-full bg-obsidian text-[9px] font-bold text-white font-mono">
                {favoritesCount}
              </span>
            )}
          </Link>

          <button
            id="navbar-cart-target"
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex size-9 items-center justify-center text-obsidian hover:opacity-65 transition cursor-pointer"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="size-4.5 stroke-[1.75] text-obsidian" />
            <motion.span
              key={cartCount}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className="absolute -right-0.5 -top-0.5 inline-flex size-4 items-center justify-center rounded-full bg-burgundy text-[9px] font-bold text-white font-mono"
            >
              {cartCount}
            </motion.span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex lg:hidden items-center justify-center p-2 text-obsidian"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-[#E6E4DF] bg-white lg:hidden"
          >
            <div className="space-y-3 px-4 py-5">
              {categories.map((cat) => (
                <div key={cat.id} className="border-b border-[#E6E4DF] pb-3">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.18em] text-obsidian"
                  >
                    <span>{cat.name}</span>
                  </button>
                  {cat.children && cat.children.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {cat.children.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleCategoryClick(c.slug)}
                          className="bg-graphite px-2.5 py-1 text-xs text-sterling"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <Link
                href="/favourites"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between pt-1 text-xs font-semibold uppercase tracking-[0.18em] text-burgundy"
              >
                <span>Favourites</span>
                <span className="font-mono text-[11px]">{favoritesCount}</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
