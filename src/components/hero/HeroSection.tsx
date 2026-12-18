import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calculator, Lock, ShieldCheck, Zap } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { RollingNumber } from '../ui/RollingNumber';
import { HeroCoin3D } from './HeroCoin3D';

export const HeroSection: React.FC = () => {
  const { spot } = useStore();

  return (
    <section
      id="top"
      className="relative overflow-hidden obsidian-grid border-b border-white/10 pt-10 pb-16 sm:pt-14 sm:pb-24"
    >
      {/* Top radial light */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-190 -translate-x-1/2 rounded-full bg-electric-teal/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Copy Column */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          {/* Live Status Pill */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-graphite/85 px-3.5 py-1.5 backdrop-blur-md">
            <span className="size-2 rounded-full bg-electric-teal animate-pulse" />
            <span className="text-xs font-medium text-sterling">
              US Silver Spot Live:
            </span>
            <RollingNumber
              value={spot.priceUsdOz}
              suffix="/oz"
              className="text-xs font-bold text-[#F5F7FA]"
            />
            <span className="hidden sm:inline text-[11px] text-electric-teal font-mono">
              Â· Real-Time Pricing
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.06]">
            <span className="silver-gradient-text">Real Silver.</span>
            <br />
            <span className="text-[#F5F7FA]">Real-Time Prices.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base sm:text-lg text-sterling/85 leading-relaxed">
            Shop investment-grade <span className="text-[#F5F7FA] font-medium">.999 &amp; .9999 fine silver</span> coins,
            bars, and rounds priced directly off the live XAG/USD spot market. Lock your quote, submit your order request in seconds, and finalize directly with our US bullion desk.
          </p>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#featured-bullion"
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full silver-gradient-bg px-6 py-3.5 text-sm font-bold text-obsidian shadow-[0_0_30px_rgba(233,237,242,0.2)] transition hover:scale-102 active:scale-98"
            >
              <span>Shop Live Silver</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </a>

            <a
              href="#spot-hub"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-graphite/90 px-6 py-3.5 text-sm font-semibold text-bright-silver hover:border-electric-teal/50 hover:bg-graphite-elevated transition"
            >
              <Calculator className="size-4 text-electric-teal" />
              <span>Spot Chart &amp; Melt Calculator</span>
            </a>
          </div>

          {/* Minimal Trust Strip */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-sterling/80">
            {[
              { icon: Zap, label: 'Live Spot Pricing' },
              { icon: Lock, label: '10-Min Price Lock' },
              { icon: ShieldCheck, label: 'Assay Verified' },
            ].map((item) => (
              <div key={item.label} className="inline-flex items-center gap-2">
                <item.icon className="size-3.5 text-electric-teal" />
                <span className="font-medium text-bright-silver">{item.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right 3D Coin Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <HeroCoin3D />
        </motion.div>
      </div>
    </section>
  );
};
