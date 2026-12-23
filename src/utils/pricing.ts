import type { PriceTier, Product, WeightUnit } from '../types';

/** Exact international Troy Ounce conversion constants (matches Django backend). */
export const GRAMS_PER_TROY_OZ = 31.1034768;
export const TROY_OZ_PER_KG = 1000 / GRAMS_PER_TROY_OZ;

/**
 * Converts a weight into Troy Ounces using exact international precision.
 */
export function convertToTroyOz(weight: number, unit: WeightUnit): number {
  switch (unit) {
    case 'oz':
      return weight;
    case 'g':
      return weight / GRAMS_PER_TROY_OZ;
    case 'kg':
      return weight * TROY_OZ_PER_KG;
  }
}

/**
 * Rounds currency values to 2 decimal places.
 */
export function roundUsd(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates the pure silver Melt Value in USD for the public Melt Calculator.
 * Melt Value = Spot_oz * Weight_oz * Purity
 */
export function calculateMeltValue(
  spotUsdOz: number,
  weight: number,
  unit: WeightUnit,
  purity: number
): number {
  const weightOz = convertToTroyOz(weight, unit);
  return roundUsd(spotUsdOz * weightOz * purity);
}

/**
 * Finds the applicable server-computed volume tier for a given quantity.
 */
export function getTierForQuantity(
  tiers: PriceTier[],
  quantity: number
): PriceTier | null {
  if (!tiers.length) return null;
  const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);
  const match = sorted.find(
    (t) => quantity >= t.minQty && (t.maxQty === null || quantity <= t.maxQty)
  );
  if (match) return match;
  return quantity < sorted[0].minQty ? sorted[0] : sorted[sorted.length - 1];
}

/**
 * Returns the customer-facing Total unit price computed by Django for a given quantity.
 * Zero client-side commission math — reads strictly from server-provided totals & tiers.
 */
export function getProductUnitPriceForQty(
  product: Pick<Product, 'unitPrice' | 'tiers'>,
  quantity = 1
): {
  unitPrice: number;
  activeTier: PriceTier | null;
} {
  const activeTier = getTierForQuantity(product.tiers, quantity);
  return {
    unitPrice: activeTier ? activeTier.unitPrice : product.unitPrice,
    activeTier,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatWeightLabel(weight: number, unit: WeightUnit): string {
  if (unit === 'oz') return `${weight} oz`;
  if (unit === 'g') return `${weight} g`;
  return `${weight} kg`;
}
