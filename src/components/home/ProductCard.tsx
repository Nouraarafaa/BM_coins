import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Check, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import type { Product } from '../../types';
import {
  calculateProductUnitPrice,
  formatWeightLabel,
  getLowestPremiumOverSpot,
} from '../../utils/pricing';
import { BullionArtwork } from '../bullion/BullionArtwork';
import { RollingNumber } from '../ui/RollingNumber';

interface ProductCardProps {
  product: Product;
  index?: number;
}

/**
 * Clean 3D-Tilt Bullion Product Card.
 * Keeps descriptions, melt breakdown, and volume tier tables for the Product Page.
 */
export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { spot, addToCart } = useStore();
  const cardRef = useRef<HTMLDivElement>(null);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const { unitPrice } = calculateProductUnitPrice(
    product,
    spot.priceUsdOz,
    1,
    spot.globalMarkupPercent
  );
  const lowestOverSpot = getLowestPremiumOverSpot(product, spot.priceUsdOz);

  // 3D Tilt Motion Values
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const springCfg = { stiffness: 220, damping: 22 };
  const rotateX = useSpring(useTransform(my, [0, 1], [6, -6]), springCfg);
  const rotateY = useSpring(useTransform(mx, [0, 1], [-6, 6]), springCfg);
  const spotX = useSpring(useTransform(mx, [0, 1], [0, 100]), springCfg);
  const spotY = useSpring(useTransform(my, [0, 1], [0, 100]), springCfg);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btnRect = e.currentTarget.getBoundingClientRect();
    addToCart(product.id, 1, {
      x: btnRect.left + btnRect.width / 2,
      y: btnRect.top + btnRect.height / 2,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      style={{ perspective: 900 }}
      className="h-full"
    >
      <motion.article
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#141720]/95 p-5 transition-colors hover:border-electric-teal/45 silver-border-glow"
      >
        {/* Cursor-following Metallic Spotlight Sheen */}
        <motion.div
          style={{
            background: useTransform(
              [spotX, spotY],
              ([x, y]) =>
                `radial-gradient(280px circle at ${x}% ${y}%, rgba(233,237,242,0.10), transparent 70%)`
            ),
          }}
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        {/* Minimal Header Row */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-medium text-sterling/75">
            {formatWeightLabel(product.weight, product.weightUnit)} Â· {product.purity}
          </span>

          {product.isBestSeller && (
            <span className="rounded-full bg-electric-teal/12 px-2.5 py-0.5 text-[10px] font-semibold text-electric-teal">
              Popular
            </span>
          )}
        </div>

        {/* Clean Bullion Visual Stage */}
        <Link
          to={`/product/${product.slug}`}
          className="relative z-10 my-4 flex h-44 items-center justify-center rounded-2xl bg-linear-to-b from-obsidian/90 to-graphite/35 p-4 border border-white/5 overflow-hidden"
        >
          <div className="size-36 transition-transform duration-500 group-hover:scale-105">
            <BullionArtwork type={product.visualType} />
          </div>
        </Link>

        {/* Title + Price + Add */}
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-4">
          <Link to={`/product/${product.slug}`} className="block">
            <h3 className="font-display text-base font-bold text-[#F5F7FA] leading-snug line-clamp-2 group-hover:text-electric-teal transition-colors">
              {product.shortName}
            </h3>
          </Link>

          <div className="flex items-end justify-between gap-3 border-t border-white/8 pt-3.5">
            <div>
              <RollingNumber
                value={unitPrice}
                className="text-xl font-bold text-[#F5F7FA]"
              />
              <div className="mt-0.5 font-mono text-[10px] text-electric-teal/90">
                As low as +${lowestOverSpot.toFixed(2)}/oz
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition cursor-pointer active:scale-95 ${
                justAdded
                  ? 'bg-spot-up text-obsidian'
                  : 'silver-gradient-bg text-obsidian hover:brightness-110'
              }`}
              aria-label={`Add ${product.shortName} to cart`}
            >
              {justAdded ? (
                <>
                  <Check className="size-3.5 stroke-2.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="size-3.5" />
                  <span>Add</span>
                  <Plus className="size-3 -ml-0.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
};
