export type WeightUnit = 'oz' | 'g' | 'kg';

export type PricingMode = 'live' | 'manual';

export type StockStatus = 'in_stock' | 'out_of_stock' | 'pre_order';

export type ChartRange = '24H' | '1W' | '1M' | '1Y' | '5Y';

export interface PriceTier {
  minQty: number;
  maxQty: number | null;
  premiumFixed: number;
  premiumPercent?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  defaultPremiumFixed: number;
  defaultPremiumPercent: number;
  badge?: string;
  accentLabel?: string;
  children?: Category[];
}

export type BullionVisualType =
  | 'eagle-coin'
  | 'maple-coin'
  | 'britannia-coin'
  | 'buffalo-round'
  | 'junk-silver'
  | 'bar-1oz'
  | 'bar-10oz'
  | 'bar-100g'
  | 'bar-1kg'
  | 'bar-100oz';

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortName: string;
  description: string;
  categoryId: string;
  categorySlug: string;
  brand: string;
  year: number | string;
  weight: number;
  weightUnit: WeightUnit;
  purity: number;
  diameterOrDimensions: string;
  pricingMode: PricingMode;
  premiumFixed: number;
  premiumPercent: number;
  manualPrice: number | null;
  tiers: PriceTier[];
  stock: number;
  status: StockStatus;
  isFeatured: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  visualType: BullionVisualType;
  imageUrl?: string;
  highlights: string[];
}

export interface SpotPriceState {
  metal: 'XAG';
  priceUsdOz: number;
  previousClose: number;
  open24h: number;
  high24h: number;
  low24h: number;
  changeUsd: number;
  changePercent: number;
  provider: string;
  isFrozen: boolean;
  globalMarkupPercent: number;
  updatedAt: number; // epoch ms
}

export interface SpotHistoryPoint {
  timestamp: number;
  label: string;
  price: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
  addedAt: number;
}

export interface CustomerReview {
  id: string;
  author: string;
  location: string;
  verifiedProduct: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
}

export interface FlyingItemPayload {
  id: string;
  x: number;
  y: number;
  label: string;
}

