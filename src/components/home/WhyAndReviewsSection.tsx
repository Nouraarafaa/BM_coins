'use client';

import React from 'react';
import { motion } from 'framer-motion';

const STATS = [
  { label: 'Fine Silver Purity', value: '.9999', sub: 'Sovereign & LBMA Only' },
  { label: 'Response Target', value: '< 15m', sub: 'US Sales Desk Callback' },
  { label: 'Checkout Lock', value: '10 Min', sub: 'Protected Spot Quote' },
  { label: 'Spot Feed Uptime', value: '99.9%', sub: 'Dual-Source Failover' },
];

export const WhyAndReviewsSection: React.FC = () => {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-10 xl:px-16">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {STATS.map((st, idx) => (
            <motion.div
              key={st.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="border border-[#E6E4DF] bg-graphite p-6 text-center"
            >
              <div className="font-serif-display text-4xl font-semibold burgundy-gradient-text">
                {st.value}
              </div>
              <div className="mt-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian">
                {st.label}
              </div>
              <div className="mt-1 text-xs text-sterling">{st.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
