import type { Metadata } from 'next';
import { ProductDetailView } from '../../../components/product/ProductDetailView';
import { MOCK_PRODUCTS } from '../../../data/mockData';

interface ProductRouteProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return MOCK_PRODUCTS.filter((p) => p.isActive).map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const product = MOCK_PRODUCTS.find((p) => p.isActive && p.slug === slug);
  if (!product) {
    return {
      title: 'Product Not Found — BMcoins',
    };
  }
  return {
    title: `${product.name} — BMcoins`,
    description: product.description,
  };
}

export default async function ProductRoute({ params }: ProductRouteProps) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}

