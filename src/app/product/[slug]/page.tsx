import type { Metadata } from 'next';
import { ProductDetailView } from '../../../components/product/ProductDetailView';
import { bullionApi } from '../../../services/bullionApi';

export const dynamic = 'force-dynamic';



interface ProductRouteProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductRouteProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await bullionApi.getProductBySlug(slug);
    if (!product) {
      return {
        title: 'Product Not Found — BMcoins',
      };
    }
    return {
      title: `${product.name} — BMcoins`,
      description: product.description,
    };
  } catch {
    return {
      title: 'Silver Bullion — BMcoins',
    };
  }
}

export default async function ProductRoute({ params }: ProductRouteProps) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}
