import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { BrandCoinMark } from '../brand/BrandLogo';

/**
 * Interactive mouse-reactive 3D BMcoins Silver Bullion Coin.
 * Tilts smoothly toward pointer with dynamic specular glare and click-to-flip reverse side.
 */
export const HeroCoin3D: React.FC = () => {
  const [flipped, setFlipped] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 20, mass: 0.8 };
  const rotateYBase = useSpring(
    useTransform(mouseX, [-160, 160], [-22, 22]),
    springConfig
  );
  const rotateX = useSpring(
    useTransform(mouseY, [-160, 160], [22, -22]),
    springConfig
  );
  const glareX = useSpring(useTransform(mouseX, [-160, 160], [15, 85]), springConfig);
  const glareY = useSpring(useTransform(mouseY, [-160, 160], [15, 85]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    mouseX.set(e.clientX - cx);
    mouseY.set(e.clientY - cy);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center py-6 select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Ambient Orbital Rings */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute size-77.5 sm:size-92.5 rounded-full border border-dashed border-sterling/15"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 52, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute size-90 sm:size-107.5 rounded-full border border-electric-teal/15"
      />
      <div className="pointer-events-none absolute size-64 rounded-full bg-electric-teal/12 blur-[70px]" />

      {/* 3D Perspective Container */}
      <div style={{ perspective: 1100 }} className="relative z-10">
        <motion.button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label="Flip 3D BMcoins Silver Coin"
          animate={{
            y: [0, -10, 0],
            rotateY: flipped ? 180 : 0,
          }}
          transition={{
            y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
            rotateY: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
          }}
          style={{
            rotateX,
            transformStyle: 'preserve-3d',
          }}
          className="relative size-60 sm:size-72 rounded-full cursor-pointer focus:outline-none group"
        >
          {/* Mouse tilt wrapper */}
          <motion.div
            style={{
              rotateY: rotateYBase,
              transformStyle: 'preserve-3d',
            }}
            className="relative size-full rounded-full"
          >
            {/* OBVERSE FACE (BM Monogram Coin) */}
            <div
              style={{ backfaceVisibility: 'hidden' }}
              className="absolute inset-0 rounded-full shadow-[0_30px_80px_-15px_rgba(0,0,0,0.9),0_0_45px_rgba(45,225,194,0.14)]"
            >
              <BrandCoinMark size={288} className="size-full" />
              {/* Dynamic Specular Light Glare */}
              <motion.div
                style={{
                  background: useTransform(
                    [glareX, glareY],
                    ([x, y]) =>
                      `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.06) 35%, transparent 68%)`
                  ),
                }}
                className="pointer-events-none absolute inset-0 rounded-full mix-blend-screen"
              />
            </div>

            {/* REVERSE FACE (Assay Specifications) */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
              className="absolute inset-0 rounded-full border-[6px] border-sterling bg-linear-to-br from-[#282E3A] via-[#131720] to-[#0B0D12] p-6 flex flex-col items-center justify-center text-center shadow-[0_30px_80px_-15px_rgba(0,0,0,0.9)]"
            >
              <div className="size-full rounded-full border border-dashed border-sterling/35 flex flex-col items-center justify-center px-4">
                <ShieldCheck className="size-8 text-electric-teal mb-2" />
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-sterling/75">
                  Assay Certified
                </span>
                <span className="mt-1 font-display text-xl font-bold silver-gradient-text">
                  1 TROY OZ
                </span>
                <span className="mt-0.5 font-mono text-xs font-semibold text-electric-teal">
                  .999 FINE SILVER
                </span>
                <div className="my-3 h-px w-24 bg-white/15" />
                <span className="font-mono text-[10px] text-sterling/65">
                  31.1035 GRAMS · XAG
                </span>
                <span className="mt-1 font-mono text-[10px] text-sterling/50">
                  SERIAL #BM-2026-001
                </span>
              </div>
            </div>
          </motion.div>
        </motion.button>
      </div>

      {/* Interactive Hint Pill */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1A1D24]/80 px-3.5 py-1.5 text-[11px] font-medium text-[#C0C6CF] hover:border-[#2DE1C2]/40 hover:text-[#F5F7FA] transition cursor-pointer"
      >
        <RefreshCw className="size-3 text-electric-teal" />
        Move cursor to tilt · Click coin to flip
      </button>
    </div>
  );
};
