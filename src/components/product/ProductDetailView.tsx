'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import {
  calculateProductUnitPrice,
  convertToTroyOz,
  formatWeightLabel,
  getLowestPremiumOverSpot,
} from '../../utils/pricing';
import { BullionArtwork } from '../bullion/BullionArtwork';
import { ProductCard } from '../home/ProductCard';
import { RollingNumber } from '../ui/RollingNumber';

interface ProductDetailViewProps {
  slug: string;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({ slug }) => {
  return <ProductDetailInner key={slug} slug={slug} />;
};

const ProductDetailInner: React.FC<{ slug: string }> = ({ slug }) => {
  const { products, categories, spot, addToCart, isFavorite, toggleFavorite } =
    useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) ?? null,
    [products, slug]
  );

  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<'obverse' | 'assay'>('obverse');
  const [zoomActive, setZoomActive] = useState<boolean>(false);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-serif-display text-4xl font-semibold text-obsidian">
          Bullion product not found
        </h1>
        <p className="mt-2 text-sm text-sterling">
          This silver item may have been moved or is no longer active.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 bg-obsidian px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
        >
          <ArrowLeft className="size-4" />
          Back to Storefront
        </Link>
      </div>
    );
  }

  const category = categories.find(
    (c) =>
      c.slug === product.categorySlug ||
      c.id === product.categoryId ||
      c.children?.some((ch) => ch.id === product.categoryId)
  );

  const favorited = isFavorite(product.id);
  const safeQty = Math.max(1, quantity);
  const { unitPrice } = calculateProductUnitPrice(
    product,
    spot.priceUsdOz,
    safeQty,
    spot.globalMarkupPercent
  );
  const lineTotal = unitPrice * safeQty;
  const lowestOverSpot = getLowestPremiumOverSpot(product, spot.priceUsdOz);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .concat(
      products.filter(
        (p) => p.id !== product.id && p.categorySlug !== product.categorySlug
      )
    )
    .slice(0, 4);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(product.id, safeQty, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const specs = [
    { label: 'Mint / Refiner', value: product.brand },
    { label: 'Year', value: String(product.year) },
    {
      label: 'Metal Weight',
      value: `${formatWeightLabel(product.weight, product.weightUnit)} (${convertToTroyOz(
        product.weight,
        product.weightUnit
      ).toFixed(3)} troy oz)`,
    },
    { label: 'Purity (Fineness)', value: `${product.purity} Fine Silver` },
    { label: 'Dimensions', value: product.diameterOrDimensions },
    {
      label: 'Pricing Mode',
      value: product.pricingMode === 'live' ? 'Spot-Indexed Live' : 'Fixed Manual',
    },
    { label: 'Availability', value: `${product.stock.toLocaleString()} units ready` },
    { label: 'Lowest Spread', value: `+$${lowestOverSpot.toFixed(2)}/oz` },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-10 sm:py-14 xl:px-16">
      {/* Breadcrumb */}
      <nav className="mb-8 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-sterling">
        <Link href="/" className="hover:text-obsidian transition">
          Home
        </Link>
        <ChevronRight className="size-3.5 text-[#C4C1BA]" />
        <Link
          href={`/?category=${product.categorySlug}`}
          className="hover:text-obsidian transition"
        >
          {category?.name ?? 'Silver Bullion'}
        </Link>
        <ChevronRight className="size-3.5 text-[#C4C1BA]" />
        <span className="text-obsidian font-semibold truncate max-w-xs sm:max-w-md">
          {product.shortName}
        </span>
      </nav>

      {/* Main 2-Column Product Showcase */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Interactive Zoomable Bullion Stage */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6 space-y-4"
        >
          <div
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={handleMouseMove}
            className="relative flex aspect-square items-center justify-center overflow-hidden border border-[#E6E4DF] bg-graphite p-5 sm:p-8 cursor-zoom-in"
          >
            <div className="absolute left-3 top-3 sm:left-5 sm:top-5 z-20 flex flex-wrap gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1.5 bg-white px-2.5 sm:px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-obsidian border border-[#E6E4DF]">
                <span className="size-1.5 rounded-full bg-spot-up" />
                In Stock
              </span>
              <span className="border border-[#E6E4DF] bg-white px-2.5 sm:px-3 py-1 font-mono text-[10px] text-sterling">
                {product.purity} AG
              </span>
            </div>

            <div className="hidden sm:inline-flex absolute right-5 top-5 z-20 items-center gap-1.5 border border-[#E6E4DF] bg-white px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-sterling">
              <ZoomIn className="size-3.5 text-obsidian" />
              <span>{zoomActive ? '2.1× Macro' : 'Hover to zoom'}</span>
            </div>

            {activeView === 'obverse' ? (
              <div
                style={{
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: zoomActive ? 'scale(2.1)' : 'scale(1)',
                }}
                className="size-64 sm:size-80 transition-transform duration-200 ease-out"
              >
                <BullionArtwork type={product.visualType} />
              </div>
            ) : (
              <div
                style={{
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: zoomActive ? 'scale(1.65)' : 'scale(1)',
                }}
                className="flex size-64 sm:size-72 flex-col items-center justify-center rounded-full border-4 border-[#D4D2CC] bg-white p-6 text-center shadow-lg transition-transform duration-200 ease-out"
              >
                <ShieldCheck className="size-9 text-obsidian mb-2" />
                <span className="text-[10px] uppercase tracking-[0.22em] text-sterling">
                  Assay Certificate
                </span>
                <span className="mt-2 font-serif-display text-3xl font-semibold text-obsidian">
                  {formatWeightLabel(product.weight, product.weightUnit)}
                </span>
                <span className="mt-1 font-mono text-xs font-semibold text-obsidian">
                  {product.purity} Fine Silver
                </span>
                <span className="mt-3 font-mono text-[11px] text-sterling">
                  {product.brand} · {product.year}
                </span>
              </div>
            )}
          </div>

          {/* Thumbnail Switcher */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveView('obverse')}
              className={`flex items-center gap-2.5 sm:gap-3 border p-2.5 sm:p-3 text-left transition cursor-pointer ${
                activeView === 'obverse'
                  ? 'border-burgundy bg-burgundy-soft/60'
                  : 'border-[#E6E4DF] bg-white hover:border-burgundy/50'
              }`}
            >
              <div className="size-9 sm:size-11 shrink-0 bg-white p-1 border border-[#E6E4DF]">
                <BullionArtwork type={product.visualType} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-obsidian truncate">
                  Primary Face
                </div>
                <div className="text-[10px] sm:text-[11px] text-sterling truncate">
                  Mint artwork &amp; finish
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('assay')}
              className={`flex items-center gap-2.5 sm:gap-3 border p-2.5 sm:p-3 text-left transition cursor-pointer ${
                activeView === 'assay'
                  ? 'border-burgundy bg-burgundy-soft/60'
                  : 'border-[#E6E4DF] bg-white hover:border-burgundy/50'
              }`}
            >
              <div className="flex size-9 sm:size-11 shrink-0 items-center justify-center bg-graphite text-obsidian border border-[#E6E4DF]">
                <ShieldCheck className="size-4 sm:size-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-obsidian truncate">
                  Assay Hallmark
                </div>
                <div className="text-[10px] sm:text-[11px] text-sterling truncate">
                  Purity &amp; weight stamp
                </div>
              </div>
            </button>
          </div>
        </motion.div>

        {/* Right: Pricing & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="lg:col-span-6 space-y-6"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-burgundy">
              <span>{product.brand}</span>
              <span>·</span>
              <span>{product.year}</span>
            </div>

            <h1 className="mt-2 font-serif-display text-3xl sm:text-5xl font-semibold text-obsidian leading-[1.06]">
              {product.name}
            </h1>

            <p className="mt-3 text-sm sm:text-base text-sterling leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Clean Live Price Readout */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-y border-[#E6E4DF] py-5">
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-sterling">
                <span className="size-1.5 rounded-full bg-burgundy animate-pulse" />
                <span>Live Price</span>
              </div>
              <RollingNumber
                value={unitPrice}
                className="mt-1 text-3xl sm:text-4xl font-bold text-obsidian"
              />
            </div>

            {safeQty > 1 && (
              <div className="text-right">
                <div className="text-xs text-sterling font-mono">
                  Total ({safeQty} pcs)
                </div>
                <RollingNumber
                  value={lineTotal}
                  className="mt-1 text-xl font-bold text-obsidian"
                />
              </div>
            )}
          </div>

          {/* Unified Quantity + Add to Cart Row */}
          <div className="space-y-3">
            {/* Quick Quantity Presets */}
            <div className="grid grid-cols-4 gap-2">
              {[1, 5, 10, 20].map((presetQty) => {
                const isSelected = safeQty === presetQty;
                return (
                  <button
                    key={presetQty}
                    type="button"
                    onClick={() => setQuantity(presetQty)}
                    className={`h-10 border font-mono text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? 'border-burgundy bg-burgundy text-white'
                        : 'border-[#DCDAD3] bg-white text-obsidian hover:border-burgundy hover:text-burgundy'
                    }`}
                  >
                    {presetQty}×
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex h-12 items-center justify-between border border-[#DCDAD3] bg-white px-1.5 sm:justify-start">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex size-9 items-center justify-center text-sterling hover:text-obsidian cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))
                  }
                  className="w-14 bg-transparent text-center font-mono text-sm font-bold text-obsidian focus:outline-none"
                  aria-label="Product quantity"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex size-9 items-center justify-center text-sterling hover:text-obsidian cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <div className="flex w-full sm:w-auto sm:flex-1 items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className={`inline-flex h-12 flex-1 items-center justify-center gap-2 px-6 text-xs font-semibold uppercase tracking-[0.18em] transition cursor-pointer active:scale-98 ${
                    justAdded
                      ? 'bg-spot-up text-white'
                      : 'bg-obsidian text-white hover:bg-burgundy'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="size-4 stroke-2.5" />
                      <span>Added {safeQty} to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="size-4" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  aria-label={
                    favorited
                      ? `Remove ${product.shortName} from favourites`
                      : `Save ${product.shortName} to favourites`
                  }
                  aria-pressed={favorited}
                  className={`inline-flex size-12 shrink-0 items-center justify-center border transition cursor-pointer ${
                    favorited
                      ? 'border-burgundy bg-burgundy-soft/60 text-burgundy'
                      : 'border-[#DCDAD3] bg-white text-sterling hover:border-burgundy hover:text-burgundy'
                  }`}
                >
                  <Heart className={`size-4.5 ${favorited ? 'fill-burgundy' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Clean Hairline Specifications */}
          <div className="pt-2">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-sterling mb-3">
              Specifications
            </h2>
            <dl className="divide-y divide-[#E6E4DF] border-y border-[#E6E4DF]">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-4 py-2.5 text-xs"
                >
                  <dt className="text-sterling">{spec.label}</dt>
                  <dd className="font-mono font-semibold text-obsidian text-right">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>
      </div>

      {/* Related Bullion */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[#E6E4DF] pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-burgundy">
                You May Also Like
              </span>
              <h2 className="mt-1 font-serif-display text-3xl font-semibold text-obsidian">
                Similar Silver Bullion
              </h2>
            </div>
            <Link
              href="/"
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian underline underline-offset-4"
            >
              View All
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel, idx) => (
              <ProductCard key={rel.id} product={rel} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

