import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ZoomIn,
} from 'lucide-react';
import { BullionArtwork } from '../components/bullion/BullionArtwork';
import { ProductCard } from '../components/home/ProductCard';
import { RollingNumber } from '../components/ui/RollingNumber';
import { useStore } from '../context/storeContextDef';
import {
  calculateProductUnitPrice,
  convertToTroyOz,
  formatUsd,
  formatWeightLabel,
  getLowestPremiumOverSpot,
} from '../utils/pricing';

const WHATSAPP_NUMBER = '15551234567';

export const ProductPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  return <ProductPageInner key={slug ?? 'unknown'} slug={slug} />;
};

const ProductPageInner: React.FC<{ slug: string | undefined }> = ({ slug }) => {
  const { products, categories, spot, addToCart } = useStore();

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

  // Scroll to top when switching products
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-3xl font-bold text-slate-900">
          Bullion product not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This silver item may have been moved or is no longer active.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full silver-gradient-bg px-6 py-3 text-xs font-bold text-white"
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

  const safeQty = Math.max(1, quantity);
  const { unitPrice, premiumApplied } = calculateProductUnitPrice(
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

  const waInquiryHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello BMcoins! I'm interested in ${safeQty} x ${product.name} @ ${formatUsd(
      unitPrice
    )} (Spot $${spot.priceUsdOz.toFixed(2)}/oz).`
  )}`;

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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-slate-900 transition">
          Home
        </Link>
        <ChevronRight className="size-3.5 text-slate-300" />
        <Link
          to={`/?category=${product.categorySlug}`}
          className="hover:text-slate-900 transition"
        >
          {category?.name ?? 'Silver Bullion'}
        </Link>
        <ChevronRight className="size-3.5 text-slate-300" />
        <span className="text-slate-900 font-medium truncate max-w-xs sm:max-w-md">
          {product.shortName}
        </span>
      </nav>

      {/* Main 2-Column Product Showcase */}
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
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
            className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-linear-to-b from-slate-100 to-slate-200/70 p-8 silver-border-glow cursor-zoom-in"
          >
            {/* Top Status Badges */}
            <div className="absolute left-5 top-5 z-20 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-600" />
                In Stock
              </span>
              <span className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 font-mono text-[11px] text-slate-700">
                {product.purity} AG
              </span>
            </div>

            <div className="absolute right-5 top-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-[11px] text-slate-600">
              <ZoomIn className="size-3.5 text-teal-600" />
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
                className="flex size-64 sm:size-72 flex-col items-center justify-center rounded-full border-4 border-slate-300 bg-white p-6 text-center shadow-xl transition-transform duration-200 ease-out"
              >
                <ShieldCheck className="size-10 text-teal-600 mb-2" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                  Assay Certificate
                </span>
                <span className="mt-2 font-display text-2xl font-bold text-slate-900">
                  {formatWeightLabel(product.weight, product.weightUnit)}
                </span>
                <span className="mt-1 font-mono text-xs font-semibold text-teal-700">
                  {product.purity} Fine Silver
                </span>
                <span className="mt-3 font-mono text-[11px] text-slate-500">
                  {product.brand} · {product.year}
                </span>
              </div>
            )}
          </div>

          {/* Thumbnail / Angle Switcher */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setActiveView('obverse')}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                activeView === 'obverse'
                  ? 'border-teal-600 bg-teal-50/50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="size-11 shrink-0 rounded-xl bg-slate-100 p-1">
                <BullionArtwork type={product.visualType} />
              </div>
              <div>
                <div className="font-display text-xs font-bold text-slate-900">
                  Primary Face
                </div>
                <div className="text-[11px] text-slate-500">
                  Mint artwork &amp; finish
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('assay')}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                activeView === 'assay'
                  ? 'border-teal-600 bg-teal-50/50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-teal-600">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <div className="font-display text-xs font-bold text-slate-900">
                  Assay Hallmark
                </div>
                <div className="text-[11px] text-slate-500">
                  Purity &amp; weight stamp
                </div>
              </div>
            </button>
          </div>
        </motion.div>

        {/* Right: Pricing Breakdown & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="lg:col-span-6 space-y-6"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-medium text-teal-700">
              <span>{product.brand}</span>
              <span>·</span>
              <span>{product.year}</span>
            </div>

            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              {product.name}
            </h1>

            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.description}
            </p>

            <p className="mt-3 text-xs font-medium text-slate-500">
              {product.highlights.join(' · ')}
            </p>
          </div>

          {/* Clean Live Price Readout */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-y border-slate-200 py-5">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <span className="size-1.5 rounded-full bg-teal-600 animate-pulse" />
                <span>Live Price</span>
                <span className="text-teal-700">· +{formatUsd(premiumApplied)} over melt</span>
              </div>
              <RollingNumber
                value={unitPrice}
                className="mt-1 text-3xl sm:text-4xl font-bold text-slate-900"
              />
            </div>

            {safeQty > 1 && (
              <div className="text-right">
                <div className="text-xs text-slate-500 font-mono">
                  Total ({safeQty} pcs)
                </div>
                <RollingNumber
                  value={lineTotal}
                  className="mt-1 text-xl font-bold text-teal-700"
                />
              </div>
            )}
          </div>

          {/* Unified Quantity + Add to Cart Row */}
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex h-12 items-center justify-between rounded-full border border-slate-300 bg-white px-1.5 sm:justify-start">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex size-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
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
                  className="w-14 bg-transparent text-center font-mono text-sm font-bold text-slate-900 focus:outline-none"
                  aria-label="Product quantity"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex size-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition cursor-pointer active:scale-98 ${
                  justAdded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-white hover:bg-teal-700 shadow-sm'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="size-4 stroke-2.5" />
                    <span>Added {safeQty} to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="size-4" />
                    <span>Add to Cart · {formatUsd(lineTotal)}</span>
                  </>
                )}
              </button>
            </div>

            <a
              href={waInquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:text-slate-900 transition"
            >
              <MessageCircle className="size-4 text-teal-600" />
              <span>Ask Desk on WhatsApp</span>
            </a>
          </div>

          {/* Clean Hairline Specifications */}
          <div className="pt-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400 mb-3">
              Specifications
            </h2>
            <dl className="divide-y divide-slate-200 border-y border-slate-200">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-4 py-2.5 text-xs"
                >
                  <dt className="text-slate-500">{spec.label}</dt>
                  <dd className="font-mono font-semibold text-slate-900 text-right">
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
        <section className="mt-20 border-t border-slate-200 pt-14">
          <div className="mb-7 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Similar Silver Bullion
            </h2>
            <Link
              to="/"
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              View All Bullion →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel, idx) => (
              <ProductCard key={rel.id} product={rel} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
