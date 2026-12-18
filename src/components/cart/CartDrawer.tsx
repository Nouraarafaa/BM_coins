'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { calculateProductUnitPrice, formatUsd } from '../../utils/pricing';
import { BullionArtwork } from '../bullion/BullionArtwork';
import { RollingNumber } from '../ui/RollingNumber';

const WHATSAPP_NUMBER = '15551234567';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    spot,
    cartSubtotal,
    cartCount,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useStore();

  const buildWhatsAppCartLink = () => {
    const lines = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const { unitPrice } = calculateProductUnitPrice(
          product,
          spot.priceUsdOz,
          item.quantity,
          spot.globalMarkupPercent
        );
        return `- ${item.quantity} x ${product.shortName} @ ${formatUsd(
          unitPrice
        )} = ${formatUsd(unitPrice * item.quantity)}`;
      })
      .filter(Boolean);

    const msg = [
      'BMcoins Quote Request',
      'Items:',
      ...lines,
      `Spot at inquiry: ${formatUsd(spot.priceUsdOz)}/oz`,
      `Estimated Total: ${formatUsd(cartSubtotal)}`,
    ].join('\n');

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-obsidian/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-[#E6E4DF] bg-white shadow-2xl"
            aria-label="Shopping bag drawer"
          >
            <div className="flex items-center justify-between border-b border-[#E6E4DF] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="size-4 text-burgundy" />
                <h2 className="font-serif-display text-2xl font-semibold text-obsidian">
                  Your Bag
                </h2>
                <span className="bg-burgundy px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="border border-[#E6E4DF] p-2 text-sterling hover:border-obsidian hover:text-obsidian transition cursor-pointer"
                aria-label="Close bag"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-[#E6E4DF] bg-graphite px-6 py-2.5 text-xs">
              <span className="uppercase tracking-[0.16em] text-[10px] font-semibold text-sterling">
                Indexed to Live Spot
              </span>
              <RollingNumber
                value={spot.priceUsdOz}
                suffix="/oz"
                className="font-bold text-obsidian"
              />
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3 bg-graphite/55">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-16">
                  <div className="flex size-16 items-center justify-center border border-[#E6E4DF] bg-white text-sterling">
                    <ShoppingBag className="size-6" />
                  </div>
                  <p className="mt-4 font-serif-display text-2xl font-semibold text-obsidian">
                    Your silver bag is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-sterling">
                    Add sovereign coins or bullion bars to view live pricing.
                  </p>
                </div>
              ) : (
                cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;
                  const { unitPrice, activeTier } = calculateProductUnitPrice(
                    product,
                    spot.priceUsdOz,
                    item.quantity,
                    spot.globalMarkupPercent
                  );
                  const lineTotal = unitPrice * item.quantity;

                  return (
                    <motion.div
                      key={item.productId}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="border border-[#E6E4DF] bg-white p-3.5"
                    >
                      <div className="flex gap-3">
                        <div className="size-16 shrink-0 bg-graphite p-1.5">
                          <BullionArtwork type={product.visualType} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${product.slug}`}
                              onClick={() => setIsCartOpen(false)}
                              className="font-serif-display text-base font-semibold text-obsidian hover:opacity-70 transition leading-tight line-clamp-2"
                            >
                              {product.shortName}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              className="text-sterling hover:text-spot-down transition cursor-pointer"
                              aria-label={`Remove ${product.shortName}`}
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>

                          <div className="mt-1 flex items-center gap-2 text-[11px] font-mono text-sterling">
                            <span>{formatUsd(unitPrice)} / ea</span>
                            {activeTier && (
                              <span className="bg-graphite px-1.5 py-0.5 text-[10px] font-medium text-obsidian">
                                Tier {activeTier.minQty}+
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#DCDAD3] bg-graphite">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQty(product.id, item.quantity - 1)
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
                                  updateCartQty(product.id, item.quantity + 1)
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
                })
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
                  <a
                    href={buildWhatsAppCartLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-obsidian px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-burgundy transition"
                  >
                    <MessageCircle className="size-4" />
                    <span>Send Quote via WhatsApp</span>
                    <ArrowRight className="size-3.5" />
                  </a>

                  <div className="flex items-center justify-between border border-[#E6E4DF] bg-graphite px-3.5 py-2.5 text-[11px] text-sterling">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="size-3.5 text-obsidian" />
                      10-Min Price Lock arrives in Phase 3
                    </span>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-obsidian hover:text-spot-down underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
