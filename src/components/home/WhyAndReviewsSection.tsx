import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Star } from 'lucide-react';
import { MOCK_REVIEWS } from '../../data/mockData';

const STATS = [
  { label: 'Fine Silver Purity', value: '.9999', sub: 'Sovereign & LBMA Only' },
  { label: 'Response Target', value: '< 15m', sub: 'US Sales Desk Callback' },
  { label: 'Checkout Lock', value: '10 Min', sub: 'Protected Spot Quote' },
  { label: 'Spot Feed Uptime', value: '99.9%', sub: 'Dual-Source Failover' },
];

export const WhyAndReviewsSection: React.FC = () => {
  return (
    <section className="bg-[#F8FAFC] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* KPI Stat Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pb-16 border-b border-slate-200">
          {STATS.map((st, idx) => (
            <motion.div
              key={st.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-2xs"
            >
              <div className="font-display text-3xl font-bold silver-gradient-text">
                {st.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900">
                {st.label}
              </div>
              <div className="mt-0.5 text-xs text-slate-500">{st.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Reviews Header */}
        <div className="mt-16 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              US Stacker Feedback
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Trusted by Private Collectors &amp; Bullion Stackers
            </h2>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-mono text-slate-800 shadow-2xs">
            <Star className="size-3.5 fill-teal-600 text-teal-600" />
            <span>4.9 / 5.0 Verified Orders</span>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid gap-5 md:grid-cols-3">
          {MOCK_REVIEWS.map((rev, idx) => (
            <motion.article
              key={rev.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 silver-border-glow"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, s) => (
                      <Star
                        key={s}
                        className="size-3.5 fill-teal-600 text-teal-600"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {rev.date}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                  {rev.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{rev.author}</div>
                  <div className="text-slate-500">{rev.location}</div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
                  <CheckCircle2 className="size-3" />
                  Verified Buyer
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
