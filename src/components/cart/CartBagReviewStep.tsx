'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type { CartItem, Product } from '../../types';
import { formatUsd, getProductUnitPriceForQty } from '../../utils/pricing';
import { PRODUCT_STATUS_META } from '../../utils/productStatus';
import { BullionArtwork } from '../bullion/BullionArtwork';
import { RollingNumber } from '../ui/RollingNumber';

interface CartBagReviewStepProps {
  cart: CartItem[];
  products: Product[];
  cartSubtotal: number;
  priceLockMinutes: number;
  highlightedProductId?: string;
  onCloseDrawer: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

export const CartBagReviewStep: React.FC<CartBagReviewStepProps> = ({
  cart,
  products,
  cartSubtotal,
  priceLockMinutes,
  highlightedProductId,
  onCloseDrawer,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
}) => {
  const unavailableItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return { id: item.productId, name: 'Unavailable product', status: 'out_of_stock' as const };
      const statusMeta = PRODUCT_STATUS_META[product.status] ?? PRODUCT_STATUS_META.in_stock;
      if (!product.isOrderable || !statusMeta.isOrderable) {
        return { id: product.id, name: product.shortName, status: product.status };
      }
      return null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const hasUnavailableItems = unavailableItems.length > 0;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3 bg-graphite/55">
        {cart.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center py-16">
            <ShoppingBag className="size-7 text-sterling/50" />
            <p className="mt-3 font-serif-display text-xl font-semibold text-obsidian">
              Your bag is empty
            </p>
          </div>
        ) : (
          <>
            {hasUnavailableItems && (
              <div
                role="alert"
                className="flex items-start gap-2.5 border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-spot-down"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p className="leading-snug">
                  Remove unavailable item{unavailableItems.length > 1 ? 's' : ''}{' '}
                  (<strong>{unavailableItems.map((u) => u.name).join(', ')}</strong>) before proceeding to checkout.
                </p>
              </div>
            )}

            {cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) {
                return (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs text-spot-down"
                  >
                    <span>This item is no longer available.</span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId)}
                      className="underline font-medium cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                );
              }

              const { unitPrice, activeTier } = getProductUnitPriceForQty(
                product,
                item.quantity
              );
              const lineTotal = unitPrice * item.quantity;
              const statusMeta =
                PRODUCT_STATUS_META[product.status] ?? PRODUCT_STATUS_META.in_stock;
              const isOrderable = product.isOrderable && statusMeta.isOrderable;
              const isFlagged = !isOrderable || highlightedProductId === product.id;

              return (
                <motion.div
                  key={item.productId}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  className={`border bg-white p-3.5 ${
                    isFlagged ? 'border-[#FECACA]' : 'border-[#E6E4DF]'
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="size-16 shrink-0 bg-graphite p-1.5 overflow-hidden">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.shortName}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <BullionArtwork type={product.visualType} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={onCloseDrawer}
                          className="font-serif-display text-base font-semibold text-obsidian hover:opacity-70 transition leading-tight line-clamp-2"
                        >
                          {product.shortName}
                        </Link>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          className="text-sterling hover:text-spot-down transition cursor-pointer"
                          aria-label={`Remove ${product.shortName}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-sterling">
                        <span>{formatUsd(unitPrice)} / ea</span>
                        {activeTier && (
                          <span className="bg-graphite px-1.5 py-0.5 text-[10px] font-medium text-obsidian">
                            Tier {activeTier.minQty}+
                          </span>
                        )}
                        {(!isOrderable || product.status === 'pre_order') && (
                          <span
                            className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                          >
                            <span className={`size-1.5 rounded-full ${statusMeta.dotClass}`} />
                            {statusMeta.label}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#DCDAD3] bg-graphite">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(product.id, item.quantity - 1)
                            }
                            className="p-1.5 text-sterling hover:text-obsidian cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="min-w-[2.2rem] text-center font-mono text-xs font-semibold text-obsidian">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(product.id, item.quantity + 1)
                            }
                            className="p-1.5 text-sterling hover:text-obsidian cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>

                        <RollingNumber
                          value={lineTotal}
                          className="text-sm font-bold text-obsidian"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </>
        )}
      </div>

      {cart.length > 0 && (
        <div className="border-t border-[#E6E4DF] bg-white p-6 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-sterling">
              <span className="uppercase tracking-[0.16em] text-[10px] font-semibold">
                Estimated Total
              </span>
              <RollingNumber
                value={cartSubtotal}
                className="text-xl font-bold text-obsidian"
              />
            </div>
            <p className="text-[11px] text-sterling">
              Shipping options &amp; insured delivery are arranged directly by our sales desk.
            </p>
          </div>

          <div className="grid gap-2.5">
            <button
              type="button"
              disabled={hasUnavailableItems}
              onClick={onProceedToCheckout}
              className="inline-flex items-center justify-center gap-2 bg-obsidian px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-burgundy transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="size-3.5" />
            </button>

            <div className="flex items-center justify-between border border-[#E6E4DF] bg-graphite px-3.5 py-2.5 text-[11px] text-sterling">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="size-3.5 text-obsidian" />
                {priceLockMinutes}-Min Price Lock at checkout
              </span>
              <button
                type="button"
                onClick={onClearCart}
                className="text-obsidian hover:text-spot-down underline cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
