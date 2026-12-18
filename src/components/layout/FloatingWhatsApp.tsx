import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { BrandCoinMark } from '../brand/BrandLogo';

const WHATSAPP_NUMBER = '15551234567'; // Placeholder from PRD Section 5.4

export const FloatingWhatsAppAndEffects: React.FC = () => {
  const { spot, flyingItems, toastMessage } = useStore();

  const whatsappText = encodeURIComponent(
    `Hello BMcoins team! I'm browsing live silver (spot $${spot.priceUsdOz.toFixed(
      2
    )}/oz) and would like assistance with an order.`
  );
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`;

  const cartEl =
    typeof document !== 'undefined'
      ? document.getElementById('navbar-cart-target')
      : null;
  const targetRect = cartEl?.getBoundingClientRect();
  const destX = targetRect ? targetRect.left + targetRect.width / 2 : window.innerWidth - 60;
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
              className="fixed top-0 left-0 size-8 rounded-full shadow-[0_0_20px_rgba(45,225,194,0.5)]"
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
            className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 sm:bottom-6 sm:left-6 sm:translate-x-0"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-electric-teal/40 bg-[#141720]/95 px-4 py-2.5 text-xs font-medium text-[#F5F7FA] shadow-2xl backdrop-blur-xl">
              <CheckCircle2 className="size-4 text-electric-teal" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp CTA (PRD Section 5.2 & 5.4) */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="group fixed bottom-20 right-4 z-40 sm:bottom-6 sm:right-6 inline-flex items-center gap-2.5 rounded-full border border-electric-teal/40 bg-[#141720]/95 px-4 py-3 text-xs font-semibold text-[#F5F7FA] shadow-[0_12px_35px_rgba(0,0,0,0.65)] backdrop-blur-xl hover:border-electric-teal hover:bg-[#1A2029] transition"
        aria-label="Chat with BMcoins on WhatsApp"
      >
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-spot-up opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-spot-up" />
        </span>
        <MessageCircle className="size-4 text-electric-teal group-hover:scale-110 transition-transform" />
        <span className="hidden sm:inline">WhatsApp Bullion Desk</span>
      </a>
    </>
  );
};
