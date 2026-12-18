import type { PriceTier, Product, WeightUnit } from '../types';

export const GRAMS_PER_TROY_OZ = 31.1035;
export const TROY_OZ_PER_KG = 32.1507;

/**
 * Converts a product weight into Troy Ounces (PRD Section 3.3).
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
 * Calculates the pure silver Melt Value in USD.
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
 * Finds the applicable volume tier for a given quantity.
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
  return match ?? sorted[sorted.length - 1];
}

/**
 * Computes unit price for a product at a given spot price and quantity (PRD Section 3.3).
 * Unit Price = Melt Value + Premium_fixed + (Melt Value * Premium_%)
 */
export function calculateProductUnitPrice(
  product: Product,
  spotUsdOz: number,
  quantity = 1,
  globalMarkupPercent = 0
): {
  unitPrice: number;
  meltValue: number;
  premiumApplied: number;
  activeTier: PriceTier | null;
} {
  const meltValue = calculateMeltValue(
    spotUsdOz,
    product.weight,
    product.weightUnit,
    product.purity
  );

  if (product.pricingMode === 'manual' && product.manualPrice !== null) {
    const withGlobal = roundUsd(
      product.manualPrice * (1 + globalMarkupPercent / 100)
    );
    return {
      unitPrice: withGlobal,
      meltValue,
      premiumApplied: roundUsd(withGlobal - meltValue),
      activeTier: null,
    };
  }

  const activeTier = getTierForQuantity(product.tiers, quantity);
  const fixedPremium = activeTier ? activeTier.premiumFixed : product.premiumFixed;
  const percentPremium =
    activeTier?.premiumPercent !== undefined
      ? activeTier.premiumPercent
      : product.premiumPercent;

  const basePrice =
    meltValue + fixedPremium + meltValue * (percentPremium / 100);
  const unitPrice = roundUsd(basePrice * (1 + globalMarkupPercent / 100));

  return {
    unitPrice,
    meltValue,
    premiumApplied: roundUsd(unitPrice - meltValue),
    activeTier,
  };
}

/**
 * Returns the "As low as $X over spot" metric using the lowest-premium tier.
 */
export function getLowestPremiumOverSpot(
  product: Product,
  spotUsdOz: number
): number {
  if (product.pricingMode === 'manual' && product.manualPrice !== null) {
    const melt = calculateMeltValue(
      spotUsdOz,
      product.weight,
      product.weightUnit,
      product.purity
    );
    return Math.max(0, roundUsd(product.manualPrice - melt));
  }

  const lowestTier = product.tiers.length
    ? [...product.tiers].sort((a, b) => a.minQty - b.minQty)[product.tiers.length - 1]
    : null;

  const weightOz = convertToTroyOz(product.weight, product.weightUnit);
  const melt = calculateMeltValue(
    spotUsdOz,
    product.weight,
    product.weightUnit,
    product.purity
  );
  const fixed = lowestTier ? lowestTier.premiumFixed : product.premiumFixed;
  const pct =
    lowestTier?.premiumPercent !== undefined
      ? lowestTier.premiumPercent
      : product.premiumPercent;

  const totalPremium = fixed + melt * (pct / 100);
  return roundUsd(totalPremium / Math.max(weightOz, 0.0001));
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
