import type { Metadata } from 'next';
import { CatalogBrowser } from '@/features/products/components/CatalogBrowser';

export const metadata: Metadata = {
  title: 'Collection',
  description:
    'Browse sarees, chaniya choli, blouses, dupattas, lehengas, traditional wear, and ethnic accessories at Mangaldeep.',
};

export default function ProductsPage() {
  return <CatalogBrowser />;
}
