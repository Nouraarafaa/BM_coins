'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { BrandCoinMark } from '../brand/BrandLogo';

export const FloatingWhatsAppAndEffects: React.FC = () => {
  const { storeConfig, spot, flyingItems, toastMessage } = useStore();

  const waDigits = (storeConfig.whatsappNumber || '').replace(/\D/g, '');
  const whatsappText = encodeURIComponent(
    `Hello ${storeConfig.brandName} team! I'm browsing live silver (spot $${spot.priceUsdOz.toFixed(
      2
    )}/oz) and would like assistance with an order.`
  );
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${whatsappText}`
    : '';

  const cartEl =
    typeof document !== 'undefined'
      ? document.getElementById('navbar-cart-target')
      : null;
  const targetRect = cartEl?.getBoundingClientRect();
  const defaultDestX = typeof window !== 'undefined' ? window.innerWidth - 60 : 1000;
  const destX = targetRect ? targetRect.left + targetRect.width / 2 : defaultDestX;
  const destY = targetRect ? targetRect.top + targetRect.height / 2 : 36;

  return (
    <>
      {/* Fly-to-cart Silver Coin Particles */}
      <div className="pointer-events-none fixed inset-0 z-70">
        <AnimatePresence>
          {flyingItems.map((item) => (
            <motion.div
              key={item.id}
              initial={{
                x: item.x - 16,
                y: item.y - 16,
                scale: 1,
                opacity: 1,
              }}
              animate={{
                x: destX - 16,
                y: destY - 16,
                scale: 0.35,
                opacity: 0.15,
                rotate: 360,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 size-8 rounded-full shadow-lg"
            >
              <BrandCoinMark size={32} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="fixed bottom-20 left-4 right-20 z-50 sm:right-auto sm:bottom-6 sm:left-6"
          >
            <div className="inline-flex items-center gap-2.5 border border-obsidian bg-obsidian px-4 py-2.5 text-xs font-medium text-white shadow-xl">
              <CheckCircle2 className="size-4 text-white" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp CTA */}
      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group fixed bottom-20 right-4 z-40 sm:bottom-6 sm:right-6 inline-flex items-center gap-2.5 border border-[#DCDAD3] bg-white px-3.5 py-3 sm:px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian shadow-lg hover:border-burgundy transition"
          aria-label={`Chat with ${storeConfig.brandName} on WhatsApp`}
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-burgundy opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-burgundy" />
          </span>
          <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="size-4.5 shrink-0 text-burgundy group-hover:scale-110 transition-transform"
          >
            <path
              fill="currentColor"
              d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.55 1.75 6.53L3 29l6.65-1.73A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3Zm0 23.62c-2.06 0-4.08-.55-5.84-1.6l-.42-.25-3.95 1.03 1.05-3.85-.27-.44A10.57 10.57 0 0 1 5.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62Zm5.82-7.92c-.32-.16-1.88-.93-2.18-1.04-.29-.1-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.15-.14.32-.37.48-.55.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67 0 1.58 1.15 3.1 1.31 3.31.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z"
            />
          </svg>
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </>
  );
};
