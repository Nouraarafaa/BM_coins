'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, TrendingUp } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { bullionApi } from '../../services/bullionApi';
import type { ChartRange, SpotHistoryPoint, WeightUnit } from '../../types';
import {
  calculateMeltValue,
  convertToTroyOz,
  formatUsd,
  GRAMS_PER_TROY_OZ,
  roundUsd,
  TROY_OZ_PER_KG,
} from '../../utils/pricing';
import { RollingNumber } from '../ui/RollingNumber';

const RANGES: ChartRange[] = ['24H', '1W', '1M', '1Y', '5Y'];

export const LiveSpotWidget: React.FC = () => {
  const { spot } = useStore();
  const [range, setRange] = useState<ChartRange>('24H');
  const [loadedRange, setLoadedRange] = useState<ChartRange | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [historyPoints, setHistoryPoints] = useState<SpotHistoryPoint[]>([]);

  const [calcWeight, setCalcWeight] = useState<string>('10');
  const [calcUnit, setCalcUnit] = useState<WeightUnit>('oz');
  const [calcPurity, setCalcPurity] = useState<number>(0.999);

  useEffect(() => {
    let active = true;

    bullionApi
      .getSpotHistory(range)
      .then((pts) => {
        if (!active) return;
        setHistoryPoints(pts);
        setLoadedRange(range);
      })
      .catch(() => {
        if (!active) return;
        setHistoryPoints([]);
        setLoadedRange(range);
      });

    return () => {
      active = false;
    };
  }, [range]);

  const isLoadingHistory = loadedRange !== range;

  const handleRangeChange = (nextRange: ChartRange) => {
    setHoverIdx(null);
    setRange(nextRange);
  };

  const points = useMemo<SpotHistoryPoint[]>(() => {
    if (historyPoints.length > 0) return historyPoints;
    if (spot.priceUsdOz > 0) {
      return [
        {
          timestamp: spot.updatedAt || 0,
          label: 'Live',
          price: spot.priceUsdOz,
        },
      ];
    }
    return [];
  }, [historyPoints, spot.priceUsdOz, spot.updatedAt]);

  const width = 640;
  const height = 220;
  const padX = 12;
  const padY = 18;

  const { linePath, areaPath, coords, minVal, maxVal } = useMemo(() => {
    if (points.length === 0) {
      return {
        linePath: '',
        areaPath: '',
        coords: [] as Array<SpotHistoryPoint & { x: number; y: number }>,
        minVal: spot.priceUsdOz,
        maxVal: spot.priceUsdOz,
      };
    }

    const prices = points.map((p) => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const span = Math.max(max - min, 0.2);

    const mapped =
      points.length === 1
        ? [
            { x: padX, y: height / 2, ...points[0] },
            { x: width - padX, y: height / 2, ...points[0] },
          ]
        : points.map((p, i) => {
            const x = padX + (i / (points.length - 1)) * (width - padX * 2);
            const y = padY + (1 - (p.price - min) / span) * (height - padY * 2);
            return { x, y, ...p };
          });

    const line = mapped
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L ${mapped[mapped.length - 1].x.toFixed(1)} ${height} L ${mapped[0].x.toFixed(1)} ${height} Z`;

    return { linePath: line, areaPath: area, coords: mapped, minVal: min, maxVal: max };
  }, [points, spot.priceUsdOz]);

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

  const pricePerGram =
    spot.priceUsdGram ?? roundUsd(spot.priceUsdOz / GRAMS_PER_TROY_OZ);
  const pricePerKilo =
    spot.priceUsdKg ?? roundUsd(spot.priceUsdOz * TROY_OZ_PER_KG);

  return (
    <section id="spot-hub" className="border-b border-[#E6E4DF] bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-10 xl:px-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-sterling">
              <TrendingUp className="size-3.5 text-obsidian" /> Market Valuation
            </span>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-obsidian">
              Silver Spot Chart &amp; Melt Calculator
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Troy Oz', value: formatUsd(spot.priceUsdOz) },
              { label: 'Gram', value: formatUsd(pricePerGram) },
              { label: 'Kilogram', value: formatUsd(pricePerKilo) },
            ].map((u) => (
              <div
                key={u.label}
                className="border border-[#E6E4DF] bg-graphite px-4 py-2"
              >
                <div className="text-[10px] uppercase tracking-[0.18em] text-sterling">
                  1 {u.label}
                </div>
                <div className="font-mono text-sm font-semibold text-obsidian tabular-nums">
                  {u.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive Chart Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 border border-[#E6E4DF] bg-graphite/60 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <div className="text-xs text-sterling font-mono">
                  {activePoint ? activePoint.label : 'Live'} · XAG/USD
                  {spot.isFrozen && (
                    <span className="ml-2 border border-amber-500/40 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800">
                      Price Frozen
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex items-baseline gap-3">
                  <RollingNumber
                    value={activePoint ? activePoint.price : spot.priceUsdOz}
                    className="text-2xl sm:text-3xl font-bold text-obsidian"
                  />
                  <span className="text-xs font-mono text-sterling">
                    Range: {formatUsd(minVal)} – {formatUsd(maxVal)}
                  </span>
                </div>
              </div>

              <div className="inline-flex border border-[#DCDAD3] bg-white p-1">
                {RANGES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRangeChange(r)}
                    className={`relative px-3 py-1 text-xs font-mono font-medium transition cursor-pointer ${
                      range === r
                        ? 'text-white'
                        : 'text-sterling hover:text-obsidian'
                    }`}
                  >
                    {range === r && (
                      <motion.span
                        layoutId="spot-range-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className="absolute inset-0 bg-obsidian"
                      />
                    )}
                    <span className="relative z-10">{r}</span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className="relative h-56 w-full select-none"
              onMouseLeave={() => setHoverIdx(null)}
            >
              {isLoadingHistory && historyPoints.length === 0 ? (
                <div className="flex h-full w-full items-center justify-center border border-dashed border-[#DCDAD3] bg-white/60 text-xs font-mono text-sterling">
                  Loading {range} market history…
                </div>
              ) : coords.length === 0 ? (
                <div className="flex h-full w-full items-center justify-center border border-dashed border-[#DCDAD3] bg-white/60 text-xs font-mono text-sterling">
                  Awaiting live spot history data…
                </div>
              ) : (
                <svg
                  viewBox={`0 0 ${width} ${height}`}
                  className="h-full w-full overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="spotAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#111111" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#111111" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {[0.25, 0.5, 0.75].map((ratio) => (
                    <line
                      key={ratio}
                      x1={0}
                      x2={width}
                      y1={height * ratio}
                      y2={height * ratio}
                      stroke="rgba(17,17,17,0.08)"
                      strokeDasharray="4 4"
                    />
                  ))}

                  <path d={areaPath} fill="url(#spotAreaGrad)" />

                  <motion.path
                    key={`${range}-${coords.length}`}
                    d={linePath}
                    fill="none"
                    stroke="#111111"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {activePoint && (
                    <>
                      <line
                        x1={activePoint.x}
                        x2={activePoint.x}
                        y1={0}
                        y2={height}
                        stroke="rgba(17,17,17,0.22)"
                        strokeDasharray="3 3"
                      />
                      <circle
                        cx={activePoint.x}
                        cy={activePoint.y}
                        r="5"
                        fill="#111111"
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                    </>
                  )}

                  {coords.map((pt, idx) => {
                    const colWidth = width / Math.max(coords.length, 1);
                    return (
                      <rect
                        key={`${pt.timestamp}-${idx}`}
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
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4DF] pt-3 text-xs text-sterling font-mono">
              <span>24H High: {formatUsd(spot.high24h)}</span>
              <span>24H Low: {formatUsd(spot.low24h)}</span>
              <span className="text-obsidian font-medium">Source: {spot.provider}</span>
            </div>
          </motion.div>

          {/* Silver Melt Calculator Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 border border-[#E6E4DF] bg-graphite/60 p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center border border-[#DCDAD3] bg-white text-obsidian">
                  <Calculator className="size-4" />
                </div>
                <div>
                  <h3 className="font-serif-display text-2xl font-semibold text-obsidian">
                    Melt Value Calculator
                  </h3>
                  <p className="text-xs text-sterling">
                    Pure silver value at live spot
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-sterling mb-1.5">
                    Weight &amp; Unit
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={calcWeight}
                      onChange={(e) => setCalcWeight(e.target.value)}
                      className="w-full border border-[#DCDAD3] bg-white px-3.5 py-2.5 font-mono text-sm text-obsidian focus:border-obsidian focus:outline-none"
                      placeholder="Enter weight"
                    />
                    <div className="inline-flex border border-[#DCDAD3] bg-white p-1">
                      {(['oz', 'g', 'kg'] as WeightUnit[]).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setCalcUnit(u)}
                          className={`px-3 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
                            calcUnit === u
                              ? 'bg-obsidian text-white'
                              : 'text-sterling hover:text-obsidian'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-sterling mb-1.5">
                    Silver Purity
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
                        className={`border py-2 font-mono text-xs font-semibold transition cursor-pointer ${
                          calcPurity === p.val
                            ? 'border-obsidian bg-obsidian text-white'
                            : 'border-[#DCDAD3] bg-white text-sterling hover:border-obsidian'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 border border-[#DCDAD3] bg-white p-4">
              <div className="flex items-center justify-between text-xs text-sterling">
                <span className="uppercase tracking-[0.16em] text-[10px] font-semibold">
                  Live Melt Value
                </span>
                <span className="font-mono">
                  {weightInOz.toFixed(3)} troy oz
                </span>
              </div>
              <div className="mt-1.5">
                <RollingNumber
                  value={meltResult}
                  className="text-3xl font-bold text-obsidian"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-sterling font-mono">
                {formatUsd(spot.priceUsdOz)} × {weightInOz.toFixed(3)} oz × {calcPurity}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
