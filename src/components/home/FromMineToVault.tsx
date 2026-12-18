'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Activity, Gem, Lock, ShieldCheck } from 'lucide-react';

const STAGES = [
  {
    step: '01',
    title: 'LBMA Refining & Minting',
    desc: 'Every coin and bar originates from sovereign mints or LBMA-accredited refineries at .999 to .9999 fine silver purity.',
    icon: Gem,
    metric: '.9999 Fineness',
  },
  {
    step: '02',
    title: 'Assay & Ultrasonic Audit',
    desc: 'Each batch undergoes XRF spectrometry and weight verification before entering vault allocation.',
    icon: ShieldCheck,
    metric: '100% Verified',
  },
  {
    step: '03',
    title: 'Live Spot Indexing',
    desc: 'Instead of stale daily pricing, BMcoins recalculates melt + tiered premium directly against XAG/USD.',
    icon: Activity,
    metric: '60s Spot Sync',
  },
  {
    step: '04',
    title: 'Price-Locked Vault Dispatch',
    desc: 'Lock your rate at checkout, confirm payment & insured shipping directly with our US desk, and track to your door.',
    icon: Lock,
    metric: 'Insured US Delivery',
  },
];

export const FromMineToVault: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 60%'],
  });
  const lineWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section
      ref={containerRef}
      className="relative border-y border-white/8 bg-[#0E1118] py-20 overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-10 xl:px-16">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-teal">
            From Mine to Vault
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#F5F7FA]">
            Built for Transparency at Every Ounce
          </h2>
          <p className="mt-3 text-sm sm:text-base text-sterling/75">
            Scroll through how physical bullion moves from sovereign mints to your hands with live-indexed pricing.
          </p>
        </div>

        {/* Scroll-driven horizontal progress beam (desktop) */}
        <div className="relative mt-12">
          <div className="hidden lg:block absolute left-0 right-0 top-9 h-0.5 bg-white/10">
            <motion.div
              style={{ width: lineWidth }}
              className="h-full bg-linear-to-r from-electric-teal via-bright-silver to-electric-teal"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <motion.div
                  key={stage.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="relative rounded-3xl border border-white/10 bg-[#141720] p-6 hover:border-electric-teal/40 transition silver-border-glow"
                >
                  <div className="flex items-center justify-between">
                    <div className="relative z-10 flex size-12 items-center justify-center rounded-2xl border border-electric-teal/30 bg-obsidian text-electric-teal">
                      <Icon className="size-5" />
                    </div>
                    <span className="font-mono text-2xl font-bold text-white/10">
                      {stage.step}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold text-[#F5F7FA]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-sterling/75 leading-relaxed">
                    {stage.desc}
                  </p>

                  <div className="mt-5 inline-flex rounded-full border border-white/10 bg-obsidian px-3 py-1 font-mono text-[11px] text-electric-teal">
                    {stage.metric}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

