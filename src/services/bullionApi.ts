import {
  INITIAL_SPOT_STATE,
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  MOCK_REVIEWS,
  generateSpotHistory,
} from '../data/mockData';
import type {
  Category,
  ChartRange,
  CustomerReview,
  Product,
  SpotHistoryPoint,
  SpotPriceState,
} from '../types';

/**
 * Frontend API Service Layer (Phase 1 Mock Implementation).
 * Matches PRD Section 8.4 endpoints so replacing mock calls with
 * fetch/axios to Django/Next proxy routes requires zero UI refactoring.
 */
export const bullionApi = {
  async getCurrentSpot(): Promise<SpotPriceState> {
    return { ...INITIAL_SPOT_STATE, updatedAt: Date.now() };
  },

  async getSpotHistory(
    range: ChartRange,
    currentSpot: number
  ): Promise<SpotHistoryPoint[]> {
    return generateSpotHistory(range, currentSpot);
  },

  async getCategories(): Promise<Category[]> {
    return MOCK_CATEGORIES.filter((c) => c.isActive).sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
  },

  async getProducts(params?: {
    categorySlug?: string;
    featuredOnly?: boolean;
  }): Promise<Product[]> {
    let items = MOCK_PRODUCTS.filter((p) => p.isActive);
    if (params?.categorySlug) {
      items = items.filter(
        (p) =>
          p.categorySlug === params.categorySlug ||
          p.categoryId === params.categorySlug
      );
    }
    if (params?.featuredOnly) {
      items = items.filter((p) => p.isFeatured);
    }
    return items;
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const found = MOCK_PRODUCTS.find((p) => p.isActive && p.slug === slug);
    return found ?? null;
  },

  async getReviews(): Promise<CustomerReview[]> {
    return MOCK_REVIEWS;
  },
};
