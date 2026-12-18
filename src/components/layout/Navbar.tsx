import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { formatUsd } from '../../utils/pricing';
import { BrandLogo } from '../brand/BrandLogo';

interface NavbarProps {
  onSelectCategory?: (slug: string) => void;
  onOpenSearch?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onSelectCategory,
  onOpenSearch,
}) => {
  const { categories, cartCount, cartSubtotal, setIsCartOpen } = useStore();
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleCategoryClick = (slug: string) => {
    setHoveredCat(null);
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/?category=${slug}`);
      return;
    }
    if (onSelectCategory) {
      onSelectCategory(slug);
    } else {
      const el = document.getElementById('featured-bullion');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSpotHubClick = (e: React.MouseEvent) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      e.preventDefault();
      navigate('/#spot-hub');
      window.setTimeout(() => {
        document.getElementById('spot-hub')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0D12]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Left: Brand */}
        <Link to="/" className="focus:outline-none">
          <BrandLogo />
        </Link>

        {/* Center: Dynamic Mega Menu built from active categories */}
        <nav
          className="hidden lg:flex items-center gap-1"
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
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-[#C0C6CF] hover:text-[#F5F7FA] hover:bg-white/[0.05] transition cursor-pointer"
                >
                  <span>{cat.name}</span>
                  {hasChildren && (
                    <ChevronDown
                      className={`size-3.5 transition-transform duration-200 ${
                        isHovered ? 'rotate-180 text-[#2DE1C2]' : ''
                      }`}
                    />
                  )}
                </button>

                <AnimatePresence>
                  {hasChildren && isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute left-0 top-full pt-2 w-72"
                    >
                      <div className="rounded-2xl border border-white/12 bg-[#141720]/95 p-2 shadow-2xl backdrop-blur-xl silver-border-glow">
                        <div className="space-y-0.5">
                          {cat.children?.map((child) => (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => handleCategoryClick(child.slug)}
                              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-white/[0.06] transition cursor-pointer group"
                            >
                              <span className="text-sm font-medium text-[#E9EDF2] group-hover:text-[#2DE1C2] transition-colors">
                                {child.name}
                              </span>
                              <span className="text-[11px] font-mono text-[#C0C6CF]/55">
                                +${child.defaultPremiumFixed.toFixed(2)}
                              </span>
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

          <a
            href="#spot-hub"
            onClick={handleSpotHubClick}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-[#2DE1C2] hover:bg-[#2DE1C2]/10 transition"
          >
            <Sparkles className="size-3.5" />
            Spot & Calculator
          </a>
        </nav>

        {/* Right: Quick Search + Cart Trigger */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1A1D24]/80 px-3.5 py-1.5 text-xs text-[#C0C6CF] hover:border-white/25 hover:text-[#F5F7FA] transition cursor-pointer"
          >
            <Search className="size-3.5 text-[#2DE1C2]" />
            <span>Search bullion...</span>
          </button>

          <button
            id="navbar-cart-target"
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#1A1D24] px-3.5 py-2 text-sm font-medium text-[#E9EDF2] hover:border-[#2DE1C2]/50 hover:bg-[#222630] transition cursor-pointer"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="size-4 text-[#2DE1C2]" />
            <span className="hidden sm:inline font-mono text-xs tabular-nums">
              {cartCount > 0 ? formatUsd(cartSubtotal) : 'Cart'}
            </span>
            <motion.span
              key={cartCount}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className="inline-flex size-5 items-center justify-center rounded-full bg-[#2DE1C2] text-[11px] font-bold text-[#0B0D12] font-mono"
            >
              {cartCount}
            </motion.span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-white/10 bg-[#1A1D24] p-2 text-[#E9EDF2]"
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
            className="overflow-hidden border-t border-white/10 bg-[#0B0D12] lg:hidden"
          >
            <div className="space-y-2 px-4 py-4">
              {categories.map((cat) => (
                <div key={cat.id} className="rounded-xl border border-white/8 bg-[#141720] p-3">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="flex w-full items-center justify-between text-left font-display text-sm font-semibold text-[#F5F7FA]"
                  >
                    <span>{cat.name}</span>
                    {cat.badge && (
                      <span className="text-[10px] font-medium text-[#2DE1C2]">
                        {cat.badge}
                      </span>
                    )}
                  </button>
                  {cat.children && cat.children.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {cat.children.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleCategoryClick(c.slug)}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-[#C0C6CF]"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <a
                href="#spot-hub"
                onClick={handleSpotHubClick}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#2DE1C2]/15 border border-[#2DE1C2]/30 py-2.5 text-sm font-medium text-[#2DE1C2]"
              >
                <Sparkles className="size-4" />
                Live Spot Chart & Melt Calculator
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
