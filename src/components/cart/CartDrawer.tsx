import React from 'react';
import { Link } from 'react-router-dom';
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
      'BMcoins Quote Request (Phase 1 Preview)',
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
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-white/12 bg-[#0E1118] shadow-2xl"
            aria-label="Shopping cart drawer"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="size-5 text-electric-teal" />
                <h2 className="font-display text-lg font-bold text-[#F5F7FA]">
                  Your Vault Cart
                </h2>
                <span className="rounded-full bg-electric-teal/15 px-2 py-0.5 font-mono text-xs font-bold text-electric-teal">
                  {cartCount}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="rounded-full border border-white/10 bg-graphite p-2 text-sterling hover:text-white cursor-pointer"
                aria-label="Close cart"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Live Spot Banner inside Cart */}
            <div className="flex items-center justify-between border-b border-white/8 bg-[#141720] px-5 py-2.5 text-xs">
              <span className="text-sterling/75">
                Prices indexed to live spot:
              </span>
              <RollingNumber
                value={spot.priceUsdOz}
                suffix="/oz"
                className="font-bold text-electric-teal"
              />
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-16">
                  <div className="flex size-16 items-center justify-center rounded-full border border-white/10 bg-[#141720] text-sterling/45">
                    <ShoppingBag className="size-7" />
                  </div>
                  <p className="mt-4 font-display text-base font-semibold text-[#F5F7FA]">
                    Your silver cart is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-sterling/65">
                    Add sovereign coins or bullion bars to see real-time volume tier pricing.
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
                      className="rounded-2xl border border-white/10 bg-[#141720] p-3.5"
                    >
                      <div className="flex gap-3">
                        <div className="size-16 shrink-0 rounded-xl border border-white/8 bg-obsidian p-1.5">
                          <BullionArtwork type={product.visualType} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${product.slug}`}
                              onClick={() => setIsCartOpen(false)}
                              className="font-display text-sm font-semibold text-[#F5F7FA] hover:text-electric-teal transition leading-tight line-clamp-2"
                            >
                              {product.shortName}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              className="text-sterling/45 hover:text-spot-down transition cursor-pointer"
                              aria-label={`Remove ${product.shortName}`}
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>

                          <div className="mt-1 flex items-center gap-2 text-[11px] font-mono text-sterling/70">
                            <span>{formatUsd(unitPrice)} / ea</span>
                            {activeTier && (
                              <span className="rounded bg-electric-teal/12 px-1.5 py-0.5 text-[10px] text-electric-teal">
                                Tier {activeTier.minQty}+
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-white/12 bg-obsidian">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQty(product.id, item.quantity - 1)
                                }
                                className="p-1.5 text-sterling hover:text-white cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="size-3" />
                              </button>
                              <span className="min-w-[2.2rem] text-center font-mono text-xs font-semibold text-[#F5F7FA]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQty(product.id, item.quantity + 1)
                                }
                                className="p-1.5 text-sterling hover:text-white cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="size-3" />
                              </button>
                            </div>

                            <RollingNumber
                              value={lineTotal}
                              className="text-sm font-bold text-[#F5F7FA]"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer / Totals */}
            {cart.length > 0 && (
              <div className="border-t border-white/10 bg-[#141720]/95 p-5 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-sterling/70">
                    <span>Estimated Subtotal (Live)</span>
                    <RollingNumber
                      value={cartSubtotal}
                      className="text-lg font-bold text-[#F5F7FA]"
                    />
                  </div>
                  <p className="text-[11px] text-sterling/55">
                    Shipping options &amp; insured delivery are arranged by our team when confirming your order.
                  </p>
                </div>

                <div className="grid gap-2.5">
                  <a
                    href={buildWhatsAppCartLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full silver-gradient-bg px-5 py-3 text-xs font-bold text-obsidian hover:brightness-110 transition"
                  >
                    <MessageCircle className="size-4" />
                    <span>Send Quote via WhatsApp</span>
                    <ArrowRight className="size-3.5" />
                  </a>

                  <div className="flex items-center justify-between rounded-xl border border-electric-teal/25 bg-obsidian/80 px-3.5 py-2.5 text-[11px] text-sterling/80">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="size-3.5 text-electric-teal" />
                      10-Min Price-Lock Checkout arrives in Phase 3
                    </span>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-sterling/55 hover:text-spot-down underline cursor-pointer"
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
