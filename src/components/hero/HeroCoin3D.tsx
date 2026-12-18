import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useStore } from '../../context/storeContextDef';
import { BrandCoinMark } from '../brand/BrandLogo';
import { RollingNumber } from '../ui/RollingNumber';

/**
 * Clean, animated 3D Silver Coin with continuous gentle levitation,
 * pointer-reactive tilt, metallic light sweep, and click-to-flip.
 */
export const HeroCoin3D: React.FC = () => {
  const { spot } = useStore();
  const [flipped, setFlipped] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springCfg = { stiffness: 170, damping: 20, mass: 0.75 };
  const rotateYBase = useSpring(
    useTransform(mouseX, [-180, 180], [-24, 24]),
    springCfg
  );
  const rotateX = useSpring(
    useTransform(mouseY, [-180, 180], [24, -24]),
    springCfg
  );
  const glareX = useSpring(useTransform(mouseX, [-180, 180], [15, 85]), springCfg);
  const glareY = useSpring(useTransform(mouseY, [-180, 180], [15, 85]), springCfg);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - (rect.left + rect.width / 2));
    mouseY.set(e.clientY - (rect.top + rect.height / 2));
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col items-center justify-center py-6 select-none"
    >
      {/* Interactive 3D Coin */}
      <div style={{ perspective: 1100 }} className="relative z-10">
        <motion.button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label="Flip 3D BMcoins Silver Coin"
          animate={{
            y: [0, -12, 0],
            rotateY: flipped ? 180 : 0,
          }}
          transition={{
            y: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
            rotateY: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
          }}
          style={{ rotateX, transformStyle: 'preserve-3d' }}
          className="relative size-60 sm:size-72 rounded-full cursor-pointer focus:outline-none"
        >
          <motion.div
            style={{ rotateY: rotateYBase, transformStyle: 'preserve-3d' }}
            className="relative size-full rounded-full"
          >
            {/* Front Face */}
            <div
              style={{ backfaceVisibility: 'hidden' }}
              className="absolute inset-0 overflow-hidden rounded-full shadow-[0_30px_65px_-18px_rgba(15,23,42,0.32)]"
            >
              <BrandCoinMark size={288} className="size-full" />

              {/* Continuous Metallic Sheen Sweep */}
              <motion.div
                animate={{ x: ['-130%', '230%'] }}
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-22deg] bg-linear-to-r from-transparent via-white/30 to-transparent"
              />

              {/* Pointer Specular Reflection */}
              <motion.div
                style={{
                  background: useTransform(
                    [glareX, glareY],
                    ([x, y]) =>
                      `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.4) 0%, transparent 62%)`
                  ),
                }}
                className="pointer-events-none absolute inset-0 rounded-full mix-blend-screen"
              />
            </div>

            {/* Reverse Face */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-6 border-slate-300 bg-linear-to-br from-white via-slate-100 to-slate-200 p-6 text-center shadow-[0_30px_65px_-18px_rgba(15,23,42,0.32)]"
            >
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-slate-400">
                BMcoins Mint
              </span>
              <span className="mt-2 font-display text-2xl font-bold text-slate-900">
                1 TROY OZ
              </span>
              <span className="mt-1 font-mono text-xs font-semibold text-teal-700">
                .999 FINE SILVER
              </span>
              <div className="my-3 h-px w-20 bg-slate-300" />
              <RollingNumber
                value={spot.priceUsdOz}
                suffix="/oz"
                className="text-base font-bold text-slate-900"
              />
            </div>
          </motion.div>
        </motion.button>
      </div>

      {/* Animated Floor Shadow Synced with Float */}
      <motion.div
        animate={{ scale: [1, 0.86, 1], opacity: [0.22, 0.12, 0.22] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="mt-6 h-4 w-44 rounded-full bg-slate-900 blur-md"
      />
    </div>
  );
};
