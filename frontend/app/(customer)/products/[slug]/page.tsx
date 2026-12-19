import type { Metadata } from 'next';
import { ProductDetailView } from '@/features/products/components/ProductDetailView';
import type { ApiEnvelope, Product } from '@/types';

const backendOrigin = (process.env.BACKEND_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

async function fetchProductForMetadata(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${backendOrigin}/api/products/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiEnvelope<{ product: Product }>;
    return json.data?.product ?? null;
  } catch {
    return null;
  }
}

/**
 * Generates dynamic Open Graph metadata so WhatsApp & social shares display
 * the real product name, product code, description, and cover photograph.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductForMetadata(slug);

  if (!product) {
    return {
      title: 'Product Details',
      description: 'Explore handcrafted traditional Indian clothing at Mangaldeep.',
    };
  }

  const description =
    product.description?.slice(0, 155) ||
    `${product.name} (${product.sku}) — inquire directly with Mangaldeep on WhatsApp.`;
  const coverUrl = product.images?.[0]?.url;

  return {
    title: `${product.name} (${product.sku})`,
    description,
    openGraph: {
      title: `${product.name} | Mangaldeep`,
      description,
      url: `${siteOrigin}/products/${product.slug}`,
      type: 'website',
      ...(coverUrl ? { images: [{ url: coverUrl, alt: product.name }] } : {}),
    },
  };
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}
