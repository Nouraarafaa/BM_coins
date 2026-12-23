'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Check, Heart, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import type { Product } from '../../types';
import {
  formatWeightLabel,
  getProductUnitPriceForQty,
} from '../../utils/pricing';
import { PRODUCT_STATUS_META } from '../../utils/productStatus';
import { BullionArtwork } from '../bullion/BullionArtwork';
import { RollingNumber } from '../ui/RollingNumber';

interface ProductCardProps {
  product: Product;
  index?: number;
}

/**
 * Boutique Silver Bullion Card.
 * Displays Total-only live price, uploaded photo (with SVG fallback), and 4 availability statuses.
 */
export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { addToCart, isFavorite, toggleFavorite } = useStore();
  const cardRef = useRef<HTMLDivElement>(null);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const favorited = isFavorite(product.id);

  const { unitPrice } = getProductUnitPriceForQty(product, 1);
  const statusMeta = PRODUCT_STATUS_META[product.status] ?? PRODUCT_STATUS_META.in_stock;
  const orderable = product.isOrderable && statusMeta.isOrderable;

  // Subtle 3D Tilt
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const springCfg = { stiffness: 220, damping: 24 };
  const rotateX = useSpring(useTransform(my, [0, 1], [4, -4]), springCfg);
  const rotateY = useSpring(useTransform(mx, [0, 1], [-4, 4]), springCfg);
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
    e.preventDefault();
    e.stopPropagation();
    if (!orderable) return;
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
      initial={{ opacity: 0, y: 18 }}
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
        className="group relative flex h-full flex-col justify-between border border-[#E6E4DF] bg-white p-4 transition-all hover:border-burgundy/70 silver-border-glow"
      >
        {/* Subtle Metallic Reflection */}
        <motion.div
          style={{
            background: useTransform(
              [spotX, spotY],
              ([x, y]) =>
                `radial-gradient(240px circle at ${x}% ${y}%, rgba(17,17,17,0.03), transparent 70%)`
            ),
          }}
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        {/* Top Minimal Label */}
        <div className="relative z-10 flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-sterling">
          <span>
            {formatWeightLabel(product.weight, product.weightUnit)} · {product.purity}
          </span>
          {product.status !== 'in_stock' ? (
            <span className={`px-2 py-0.5 text-[9px] font-semibold tracking-[0.14em] ${statusMeta.cardLabelClass}`}>
              {statusMeta.label}
            </span>
          ) : product.isBestSeller ? (
            <span className="bg-burgundy px-2 py-0.5 text-[9px] font-semibold tracking-[0.18em] text-white">
              BEST SELLER
            </span>
          ) : null}
        </div>

        {/* Clean Gallery Frame + Slide-Up Quick Add */}
        <div className="relative z-10 my-3.5 overflow-hidden bg-graphite">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(product.id);
            }}
            aria-label={
              favorited
                ? `Remove ${product.shortName} from favourites`
                : `Save ${product.shortName} to favourites`
            }
            aria-pressed={favorited}
            className={`absolute right-2.5 top-2.5 z-20 flex size-8 items-center justify-center border transition cursor-pointer ${
              favorited
                ? 'border-burgundy/40 bg-white text-burgundy'
                : 'border-[#E6E4DF] bg-white/90 text-sterling hover:border-burgundy hover:text-burgundy'
            }`}
          >
            <Heart className={`size-4 ${favorited ? 'fill-burgundy' : ''}`} />
          </button>

          <Link
            href={`/product/${product.slug}`}
            className="flex h-48 items-center justify-center p-5"
          >
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-38 w-38 object-contain transition-transform duration-500 group-hover:scale-106"
              />
            ) : (
              <div className="size-36 transition-transform duration-500 group-hover:scale-108">
                <BullionArtwork type={product.visualType} />
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!orderable}
            className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 ${
              !orderable
                ? 'translate-y-0 bg-[#E6E4DF] text-sterling cursor-not-allowed'
                : justAdded
                ? 'translate-y-0 bg-spot-up text-white cursor-pointer'
                : 'translate-y-0 lg:translate-y-full lg:group-hover:translate-y-0 bg-obsidian text-white hover:bg-burgundy cursor-pointer'
            }`}
            aria-label={
              orderable
                ? `Add ${product.shortName} to bag`
                : `${product.shortName} is ${statusMeta.label}`
            }
          >
            {!orderable ? (
              <span>{statusMeta.label}</span>
            ) : justAdded ? (
              <>
                <Check className="size-3.5 stroke-2.5" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="size-3.5" />
                <span>{product.status === 'pre_order' ? 'Pre-Order' : 'Quick Add'}</span>
                <Plus className="size-3" />
              </>
            )}
          </button>
        </div>

        {/* Minimal Footer: Title + Total Live Price */}
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-2 pt-1">
          <Link href={`/product/${product.slug}`} className="block">
            <h3 className="font-serif-display text-lg font-semibold text-obsidian leading-snug line-clamp-2 group-hover:opacity-75 transition-opacity">
              {product.shortName}
            </h3>
          </Link>

          <div className="border-t border-[#F0EFEA] pt-2.5">
            <RollingNumber
              value={unitPrice}
              className="text-base font-bold text-obsidian"
            />
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
};
