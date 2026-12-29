import type {
  ApiErrorEnvelope,
  CartQuoteItemInput,
  CartQuoteResponse,
  Category,
  ChartRange,
  CustomerReview,
  LivePricesResponse,
  OrderCreatePayload,
  OrderResponse,
  Product,
  SpotHistoryPoint,
  SpotHistoryResponse,
  SpotPriceState,
  StockStatus,
  StoreConfig,
  WeightUnit,
} from '../types';

const DEFAULT_DEV_API_BASE_URL = 'http://127.0.0.1:8000';
const DEFAULT_PROD_API_BASE_URL = 'https://bmcoins-backend-production.up.railway.app';

export function getApiBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/+$/, '');
  const isProd = process.env.NODE_ENV === 'production';

  // In local dev browser sessions, use Next.js same-origin rewrite (/api/v1/...)
  // to avoid localhost vs 127.0.0.1 (IPv6), LAN IP CORS, and PNA blocks.
  if (typeof window !== 'undefined' && !isProd) {
    if (!raw || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(raw)) {
      return '';
    }
  }

  return raw || (isProd ? DEFAULT_PROD_API_BASE_URL : DEFAULT_DEV_API_BASE_URL);
}

export class BullionApiError extends Error {
  status: number;
  code: string;
  details: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    details: Record<string, unknown> = {}
  ) {
    super(message);
    this.name = 'BullionApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ProductQueryParams {
  category?: string;
  search?: string;
  featured?: boolean;
  bestSeller?: boolean;
  status?: StockStatus;
  purity?: number;
  weightUnit?: WeightUnit;
  ids?: string[];
  slugs?: string[];
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'newest';
}

async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const url = `${getApiBaseUrl()}/api/v1${path}`;
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers,
      cache: init.cache ?? 'no-store',
    });
  } catch (err) {
    throw new BullionApiError(
      0,
      'NETWORK_ERROR',
      err instanceof Error ? err.message : 'Unable to reach the live bullion API.'
    );
  }

  if (!response.ok) {
    let code = 'API_ERROR';
    let message = `Request failed with status ${response.status}.`;
    let details: Record<string, unknown> = {};
    try {
      const payload = (await response.json()) as Partial<ApiErrorEnvelope>;
      if (payload?.error) {
        code = payload.error.code || code;
        message = payload.error.message || message;
        details = payload.error.details || details;
      }
    } catch {
      // Keep default error envelope when body is not JSON
    }
    throw new BullionApiError(response.status, code, message, details);
  }

  return (await response.json()) as T;
}

function buildQueryString(params?: ProductQueryParams): string {
  if (!params) return '';
  const search = new URLSearchParams();
  if (params.category && params.category !== 'all') {
    search.set('category', params.category);
  }
  if (params.search?.trim()) search.set('search', params.search.trim());
  if (params.featured) search.set('featured', 'true');
  if (params.bestSeller) search.set('bestSeller', 'true');
  if (params.status) search.set('status', params.status);
  if (params.purity !== undefined) search.set('purity', String(params.purity));
  if (params.weightUnit) search.set('weightUnit', params.weightUnit);
  if (params.ids?.length) search.set('ids', params.ids.join(','));
  if (params.slugs?.length) search.set('slugs', params.slugs.join(','));
  if (params.sort) search.set('sort', params.sort);
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Live Django REST API client matching PRD 06 (/api/v1/, camelCase wire format).
 */
export const bullionApi = {
  async getStoreConfig(): Promise<StoreConfig> {
    return apiRequest<StoreConfig>('/store/config/');
  },

  async getCurrentSpot(): Promise<SpotPriceState> {
    return apiRequest<SpotPriceState>('/spot/current/');
  },

  async getLivePrices(): Promise<LivePricesResponse> {
    return apiRequest<LivePricesResponse>('/prices/live/');
  },

  async getSpotHistory(range: ChartRange = '24H'): Promise<SpotHistoryPoint[]> {
    const data = await apiRequest<SpotHistoryResponse>(
      `/spot/history/?range=${encodeURIComponent(range)}`
    );
    return data.points;
  },

  async getCategories(): Promise<Category[]> {
    return apiRequest<Category[]>('/categories/');
  },

  async getProducts(params?: ProductQueryParams): Promise<Product[]> {
    return apiRequest<Product[]>(`/products/${buildQueryString(params)}`);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      return await apiRequest<Product>(
        `/products/${encodeURIComponent(slug)}/`
      );
    } catch (err) {
      if (err instanceof BullionApiError && err.status === 404) {
        return null;
      }
      throw err;
    }
  },

  async getReviews(): Promise<CustomerReview[]> {
    return apiRequest<CustomerReview[]>('/reviews/');
  },

  async createCartQuote(
    items: CartQuoteItemInput[]
  ): Promise<CartQuoteResponse> {
    return apiRequest<CartQuoteResponse>('/cart/quote/', {
      method: 'POST',
      body: JSON.stringify({ items }),
    });
  },

  async createOrder(payload: OrderCreatePayload): Promise<OrderResponse> {
    return apiRequest<OrderResponse>('/orders/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
