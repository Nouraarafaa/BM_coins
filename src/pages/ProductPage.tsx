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
  Sparkles,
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
        <h1 className="font-display text-3xl font-bold text-[#F5F7FA]">
          Bullion product not found
        </h1>
        <p className="mt-2 text-sm text-sterling/70">
          This silver item may have been moved or is no longer active.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full silver-gradient-bg px-6 py-3 text-xs font-bold text-obsidian"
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
  const { unitPrice, meltValue, premiumApplied, activeTier } =
    calculateProductUnitPrice(
      product,
      spot.priceUsdOz,
      safeQty,
      spot.globalMarkupPercent
    );
  const lineTotal = unitPrice * safeQty;
  const lowestOverSpot = getLowestPremiumOverSpot(product, spot.priceUsdOz);
  const troyOzTotal = convertToTroyOz(product.weight, product.weightUnit) * safeQty;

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
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-sterling/70">
        <Link to="/" className="hover:text-[#F5F7FA] transition">
          Home
        </Link>
        <ChevronRight className="size-3.5 text-sterling/40" />
        <Link
          to={`/?category=${product.categorySlug}`}
          className="hover:text-[#F5F7FA] transition"
        >
          {category?.name ?? 'Silver Bullion'}
        </Link>
        <ChevronRight className="size-3.5 text-sterling/40" />
        <span className="text-bright-silver font-medium truncate max-w-xs sm:max-w-md">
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
            className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-white/12 bg-linear-to-b from-[#141720] to-obsidian p-8 silver-border-glow cursor-zoom-in"
          >
            {/* Top Status Badges */}
            <div className="absolute left-5 top-5 z-20 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-spot-up/30 bg-spot-up/12 px-3 py-1 text-[11px] font-semibold text-spot-up">
                <span className="size-1.5 rounded-full bg-spot-up" />
                In Stock
              </span>
              <span className="rounded-full border border-white/10 bg-obsidian/85 px-3 py-1 font-mono text-[11px] text-sterling">
                {product.purity} AG
              </span>
            </div>

            <div className="absolute right-5 top-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-obsidian/85 px-3 py-1 text-[11px] text-sterling/80">
              <ZoomIn className="size-3.5 text-electric-teal" />
              <span>{zoomActive ? '2.1Ã— Macro' : 'Hover to zoom'}</span>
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
                className="flex size-64 sm:size-72 flex-col items-center justify-center rounded-full border-4 border-sterling/50 bg-[#131720] p-6 text-center transition-transform duration-200 ease-out"
              >
                <ShieldCheck className="size-10 text-electric-teal mb-2" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-sterling/65">
                  Assay Certificate
                </span>
                <span className="mt-2 font-display text-2xl font-bold silver-gradient-text">
                  {formatWeightLabel(product.weight, product.weightUnit)}
                </span>
                <span className="mt-1 font-mono text-xs text-electric-teal">
                  {product.purity} Fine Silver
                </span>
                <span className="mt-3 font-mono text-[11px] text-sterling/70">
                  {product.brand} Â· {product.year}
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
                  ? 'border-electric-teal bg-[#1A2029]'
                  : 'border-white/10 bg-[#141720] hover:border-white/25'
              }`}
            >
              <div className="size-11 shrink-0 rounded-xl bg-obsidian p-1">
                <BullionArtwork type={product.visualType} />
              </div>
              <div>
                <div className="font-display text-xs font-bold text-[#F5F7FA]">
                  Primary Face
                </div>
                <div className="text-[11px] text-sterling/60">
                  Mint artwork &amp; finish
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('assay')}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                activeView === 'assay'
                  ? 'border-electric-teal bg-[#1A2029]'
                  : 'border-white/10 bg-[#141720] hover:border-white/25'
              }`}
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-obsidian text-electric-teal">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <div className="font-display text-xs font-bold text-[#F5F7FA]">
                  Assay Hallmark
                </div>
                <div className="text-[11px] text-sterling/60">
                  Purity &amp; weight stamp
                </div>
              </div>
            </button>
          </div>
        </motion.div>

        {/* Right: Pricing Breakdown, Volume Tiers & Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="lg:col-span-6 space-y-6"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-electric-teal">
              <span>{product.brand}</span>
              <span>Â·</span>
              <span>{product.year}</span>
            </div>

            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#F5F7FA] leading-tight">
              {product.name}
            </h1>

            <p className="mt-3 text-sm sm:text-base text-sterling/80 leading-relaxed">
              {product.description}
            </p>

            {/* Highlights */}
            <div className="mt-4 flex flex-wrap gap-2">
              {product.highlights.map((h) => (
                <span
                  key={h}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141720] px-3 py-1 text-xs text-bright-silver"
                >
                  <Sparkles className="size-3 text-electric-teal" />
                  {h}
                </span>
              ))}
            </div>
          </div>

          {/* Live Price Breakdown Card */}
          <div className="rounded-3xl border border-white/12 bg-[#141720] p-5 silver-border-glow">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-sterling/65 font-mono">
                  Live Unit Price ({safeQty} {safeQty === 1 ? 'pc' : 'pcs'})
                </div>
                <RollingNumber
                  value={unitPrice}
                  className="mt-1 text-3xl sm:text-4xl font-bold text-[#F5F7FA]"
                />
              </div>

              <div className="text-right">
                <div className="text-xs text-sterling/65 font-mono">
                  Subtotal ({troyOzTotal.toFixed(2)} oz AG)
                </div>
                <RollingNumber
                  value={lineTotal}
                  className="mt-1 text-xl font-bold text-electric-teal"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/8 pt-4 text-xs font-mono">
              <div>
                <span className="block text-[10px] text-sterling/55">
                  Melt Value
                </span>
                <span className="font-semibold text-bright-silver">
                  {formatUsd(meltValue)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-sterling/55">
                  Premium / Unit
                </span>
                <span className="font-semibold text-electric-teal">
                  +{formatUsd(premiumApplied)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-sterling/55">
                  Active Tier
                </span>
                <span className="font-semibold text-bright-silver">
                  {activeTier
                    ? `${activeTier.minQty}${activeTier.maxQty ? `â€“${activeTier.maxQty}` : '+'}`
                    : 'Standard'}
                </span>
              </div>
            </div>
          </div>

          {/* Quantity + Add to Cart + WhatsApp */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* Stepper */}
              <div className="inline-flex items-center rounded-full border border-white/15 bg-[#141720] p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex size-10 items-center justify-center rounded-full text-sterling hover:bg-white/10 hover:text-white cursor-pointer"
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
                  className="w-16 bg-transparent text-center font-mono text-sm font-bold text-[#F5F7FA] focus:outline-none"
                  aria-label="Product quantity"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex size-10 items-center justify-center rounded-full text-sterling hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              {/* Quick Qty Presets */}
              <div className="flex gap-1.5">
                {[1, 10, 20, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(preset)}
                    className={`rounded-full border px-3 py-2 font-mono text-xs font-semibold transition cursor-pointer ${
                      safeQty === preset
                        ? 'border-electric-teal bg-electric-teal/15 text-electric-teal'
                        : 'border-white/10 bg-[#141720] text-sterling hover:border-white/25'
                    }`}
                  >
                    Ã—{preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAdd}
                className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition cursor-pointer active:scale-98 ${
                  justAdded
                    ? 'bg-spot-up text-obsidian'
                    : 'silver-gradient-bg text-obsidian hover:brightness-110'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="size-4 stroke-2.5" />
                    <span>Added {safeQty} to Vault Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="size-4" />
                    <span>Add {safeQty} to Cart Â· {formatUsd(lineTotal)}</span>
                  </>
                )}
              </button>

              <a
                href={waInquiryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-[#141720] px-6 py-3.5 text-sm font-semibold text-bright-silver hover:border-electric-teal/50 hover:bg-[#1A2029] transition"
              >
                <MessageCircle className="size-4 text-electric-teal" />
                <span>Ask Desk on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="rounded-3xl border border-white/10 bg-[#141720]/70 p-5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#F5F7FA] mb-4">
              Bullion Specifications
            </h2>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-white/6 bg-obsidian/60 px-3.5 py-2.5"
                >
                  <dt className="text-[11px] text-sterling/60">{spec.label}</dt>
                  <dd className="mt-0.5 font-mono text-xs font-semibold text-[#F5F7FA]">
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
        <section className="mt-20 border-t border-white/10 pt-14">
          <div className="mb-7 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#F5F7FA]">
              Similar Silver Bullion
            </h2>
            <Link
              to="/"
              className="text-xs font-semibold text-electric-teal hover:underline"
            >
              View All Bullion â†’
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
