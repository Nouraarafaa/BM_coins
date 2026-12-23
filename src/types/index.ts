export type WeightUnit = 'oz' | 'g' | 'kg';

export type PricingMode = 'live' | 'manual';

export type StockStatus = 'in_stock' | 'out_of_stock' | 'coming_soon' | 'pre_order';

export type ChartRange = '24H' | '1W' | '1M' | '1Y' | '5Y';

export type PreferredContact = 'whatsapp' | 'phone' | 'email';

export interface PriceTier {
  minQty: number;
  maxQty: number | null;
  unitPrice: number;
}

export interface ProductImage {
  id: number;
  url: string;
  altText: string;
  viewType: string;
  isPrimary: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  badge?: string;
  accentLabel?: string;
  visualType?: BullionVisualType;
  imageUrl?: string | null;
  productCount?: number;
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
  sku?: string | null;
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
  unitPrice: number;
  tiers: PriceTier[];
  stock: number;
  status: StockStatus;
  isOrderable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  visualType: BullionVisualType;
  imageUrl?: string | null;
  images?: ProductImage[];
  highlights: string[];
  relatedProducts?: Product[];
}

export interface SpotPriceState {
  metal: 'XAG';
  priceUsdOz: number;
  priceUsdGram?: number;
  priceUsdKg?: number;
  previousClose: number;
  open24h: number;
  high24h: number;
  low24h: number;
  changeUsd: number;
  changePercent: number;
  provider: string;
  isFrozen: boolean;
  updatedAt: number; // epoch ms
}

export interface LiveProductPrice {
  unitPrice: number;
  status: StockStatus;
  isOrderable: boolean;
  tiers: PriceTier[];
}

export interface LivePricesResponse {
  spot: SpotPriceState;
  products: Record<string, LiveProductPrice>;
}

export interface SpotHistoryPoint {
  timestamp: number;
  label: string;
  price: number;
}

export interface SpotHistoryResponse {
  range: ChartRange;
  metal: 'XAG';
  points: SpotHistoryPoint[];
}

export interface StoreConfig {
  brandName: string;
  whatsappNumber: string;
  supportPhone: string;
  supportEmail: string;
  priceLockMinutes: number;
  checkoutDisclaimer: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  addedAt: number;
}

export interface CartQuoteItemInput {
  productId: string;
  quantity: number;
}

export interface CartQuoteItem {
  productId: string;
  shortName: string;
  quantity: number;
  unitPrice: number;
  tierLabel: string | null;
  lineTotal: number;
}

export interface CartQuoteResponse {
  lockToken: string;
  expiresAt: string;
  lockDurationSeconds: number;
  spotPriceUsdOz: number;
  items: CartQuoteItem[];
  subtotalUsd: number;
}

export interface OrderCustomerInput {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  state: string;
  city?: string;
  preferredContact: PreferredContact;
  notes?: string;
}

export interface OrderCreatePayload {
  lockToken?: string | null;
  customer: OrderCustomerInput;
  acceptedTerms: boolean;
  items: CartQuoteItemInput[];
}

export interface OrderItemResponse {
  productId: string | null;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderResponse {
  orderNumber: string;
  status: string;
  spotPriceSnapshot: number;
  totalSnapshot: number;
  createdAt: string;
  priceLockApplied: boolean;
  items: OrderItemResponse[];
  whatsappMessage: string;
  whatsappUrl: string;
}

export interface CustomerReview {
  id: string | number;
  author: string;
  location: string;
  verifiedProduct: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface FlyingItemPayload {
  id: string;
  x: number;
  y: number;
  label: string;
}
