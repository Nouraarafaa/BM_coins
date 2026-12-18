import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, TrendingUp } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { generateSpotHistory } from '../../data/mockData';
import type { ChartRange, WeightUnit } from '../../types';
import {
  calculateMeltValue,
  convertToTroyOz,
  formatUsd,
  roundUsd,
} from '../../utils/pricing';
import { RollingNumber } from '../ui/RollingNumber';

const RANGES: ChartRange[] = ['24H', '1W', '1M', '1Y', '5Y'];

export const LiveSpotWidget: React.FC = () => {
  const { spot } = useStore();
  const [range, setRange] = useState<ChartRange>('24H');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  // Silver Melt Calculator state
  const [calcWeight, setCalcWeight] = useState<string>('10');
  const [calcUnit, setCalcUnit] = useState<WeightUnit>('oz');
  const [calcPurity, setCalcPurity] = useState<number>(0.999);

  const points = useMemo(
    () => generateSpotHistory(range, spot.priceUsdOz),
    [range, spot.priceUsdOz]
  );

  // Build SVG path geometry
  const width = 640;
  const height = 220;
  const padX = 12;
  const padY = 18;

  const { linePath, areaPath, coords, minVal, maxVal } = useMemo(() => {
    const prices = points.map((p) => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const span = Math.max(max - min, 0.2);

    const mapped = points.map((p, i) => {
      const x =
        padX + (i / Math.max(points.length - 1, 1)) * (width - padX * 2);
      const y =
        padY +
        (1 - (p.price - min) / span) * (height - padY * 2);
      return { x, y, ...p };
    });

    const line = mapped
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L ${mapped[mapped.length - 1].x.toFixed(1)} ${height} L ${mapped[0].x.toFixed(1)} ${height} Z`;

    return { linePath: line, areaPath: area, coords: mapped, minVal: min, maxVal: max };
  }, [points]);

  const activePoint =
    hoverIdx !== null && coords[hoverIdx]
      ? coords[hoverIdx]
      : coords[coords.length - 1];

  const numericWeight = Math.max(0, parseFloat(calcWeight) || 0);
  const weightInOz = convertToTroyOz(numericWeight, calcUnit);
  const meltResult = calculateMeltValue(
    spot.priceUsdOz,
    numericWeight,
    calcUnit,
    calcPurity
  );

  const pricePerGram = roundUsd(spot.priceUsdOz / 31.1035);
  const pricePerKilo = roundUsd(spot.priceUsdOz * 32.1507);

  return (
    <section id="spot-hub" className="border-b border-slate-200 bg-slate-100/80 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              <TrendingUp className="size-3.5" /> Live Bullion Market Hub
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Silver Spot Chart &amp; Instant Melt Calculator
            </h2>
          </div>

          {/* Unit Spot Conversions */}
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Troy Oz', value: formatUsd(spot.priceUsdOz) },
              { label: 'Gram', value: formatUsd(pricePerGram) },
              { label: 'Kilogram', value: formatUsd(pricePerKilo) },
            ].map((u) => (
              <div
                key={u.label}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-2xs"
              >
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  1 {u.label}
                </div>
                <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {u.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive Chart Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 silver-border-glow"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <div className="text-xs text-slate-500 font-mono">
                  {activePoint ? activePoint.label : 'Live'} · XAG/USD
                </div>
                <div className="mt-0.5 flex items-baseline gap-3">
                  <RollingNumber
                    value={activePoint ? activePoint.price : spot.priceUsdOz}
                    className="text-2xl sm:text-3xl font-bold text-slate-900"
                  />
                  <span className="text-xs font-mono text-slate-500">
                    Range: {formatUsd(minVal)} – {formatUsd(maxVal)}
                  </span>
                </div>
              </div>

              {/* Range Tabs */}
              <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
                {RANGES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={`relative rounded-full px-3 py-1 text-xs font-mono font-medium transition cursor-pointer ${
                      range === r
                        ? 'text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {range === r && (
                      <motion.span
                        layoutId="spot-range-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-slate-900"
                      />
                    )}
                    <span className="relative z-10">{r}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive SVG Chart */}
            <div
              className="relative h-56 w-full select-none"
              onMouseLeave={() => setHoverIdx(null)}
            >
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="h-full w-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="spotAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0D9488" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#0D9488" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Subtle grid lines */}
                {[0.25, 0.5, 0.75].map((ratio) => (
                  <line
                    key={ratio}
                    x1={0}
                    x2={width}
                    y1={height * ratio}
                    y2={height * ratio}
                    stroke="rgba(15,23,42,0.08)"
                    strokeDasharray="4 4"
                  />
                ))}

                {/* Area fill */}
                <path d={areaPath} fill="url(#spotAreaGrad)" />

                {/* Animated Draw-in Line */}
                <motion.path
                  key={range}
                  d={linePath}
                  fill="none"
                  stroke="#0D9488"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Hover crosshair & dot */}
                {activePoint && (
                  <>
                    <line
                      x1={activePoint.x}
                      x2={activePoint.x}
                      y1={0}
                      y2={height}
                      stroke="rgba(15,23,42,0.2)"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={activePoint.x}
                      cy={activePoint.y}
                      r="5.5"
                      fill="#0D9488"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                  </>
                )}

                {/* Invisible hover columns */}
                {coords.map((pt, idx) => {
                  const colWidth = width / coords.length;
                  return (
                    <rect
                      key={pt.timestamp}
                      x={Math.max(0, pt.x - colWidth / 2)}
                      y={0}
                      width={colWidth}
                      height={height}
                      fill="transparent"
                      onMouseEnter={() => setHoverIdx(idx)}
                    />
                  );
                })}
              </svg>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 font-mono">
              <span>24H High: {formatUsd(spot.high24h)}</span>
              <span>24H Low: {formatUsd(spot.low24h)}</span>
              <span className="text-teal-700 font-medium">Source: {spot.provider}</span>
            </div>
          </motion.div>

          {/* Silver Melt Calculator Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 silver-border-glow flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-teal-50 border border-teal-600/20 text-teal-700">
                  <Calculator className="size-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Silver Melt Calculator
                  </h3>
                  <p className="text-xs text-slate-500">
                    Compute pure melt value at live spot
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {/* Weight & Unit */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Weight &amp; Unit
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={calcWeight}
                      onChange={(e) => setCalcWeight(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                      placeholder="Enter weight"
                    />
                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                      {(['oz', 'g', 'kg'] as WeightUnit[]).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setCalcUnit(u)}
                          className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
                            calcUnit === u
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Purity Presets */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Silver Purity (Fineness)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: '.9999', val: 0.9999 },
                      { label: '.999', val: 0.999 },
                      { label: '.925', val: 0.925 },
                      { label: '.900', val: 0.9 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setCalcPurity(p.val)}
                        className={`rounded-xl border py-2 font-mono text-xs font-semibold transition cursor-pointer ${
                          calcPurity === p.val
                            ? 'border-teal-600 bg-teal-50 text-teal-700'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Result Box */}
            <div className="mt-6 rounded-2xl border border-teal-600/20 bg-linear-to-br from-teal-50/70 to-slate-50 p-4">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Live Melt Value</span>
                <span className="font-mono">
                  {weightInOz.toFixed(3)} troy oz gross
                </span>
              </div>
              <div className="mt-1.5">
                <RollingNumber
                  value={meltResult}
                  className="text-3xl font-bold text-teal-700"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 font-mono">
                Formula: Spot ({formatUsd(spot.priceUsdOz)}) × {weightInOz.toFixed(3)} oz × {calcPurity}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
