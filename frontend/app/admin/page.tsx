'use client';

import React from 'react';
import Link from 'next/link';
import {
  Shirt,
  CheckCircle2,
  EyeOff,
  FolderTree,
  PackageX,
  Star,
  Sparkles,
  Plus,
  QrCode,
  ArrowRight,
} from 'lucide-react';
import { useDashboardStats } from '@/features/auth/hooks';
import { Badge, Card, EmptyState, Skeleton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { AVAILABILITY_META } from '@/lib/constants';
import { formatInrPrice, formatShortDate } from '@/lib/formatters';

export default function AdminDashboardPage() {
  const { data: stats, isLoading, isError, refetch } = useDashboardStats();

  const kpis = [
    { label: 'Total Products', value: stats?.totalProducts ?? 0, icon: Shirt, tone: 'text-maroon bg-champagne' },
    { label: 'Active Products', value: stats?.activeProducts ?? 0, icon: CheckCircle2, tone: 'text-success bg-[#E9F3ED]' },
    { label: 'Inactive Products', value: stats?.inactiveProducts ?? 0, icon: EyeOff, tone: 'text-ink-muted bg-ivory-deep' },
    { label: 'Total Categories', value: stats?.totalCategories ?? 0, icon: FolderTree, tone: 'text-gold-dark bg-[#F7F1E5]' },
    { label: 'Out of Stock', value: stats?.outOfStockProducts ?? 0, icon: PackageX, tone: 'text-danger bg-[#F8EAEB]' },
    { label: 'Featured', value: stats?.featuredProducts ?? 0, icon: Star, tone: 'text-maroon bg-champagne' },
    { label: 'New Arrivals', value: stats?.newArrivals ?? 0, icon: Sparkles, tone: 'text-gold-dark bg-[#F7F1E5]' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">Dashboard</h1>
          <p className="text-sm text-ink-muted mt-1">
            Live overview of your Mangaldeep digital catalog.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/admin/qr">
            <Button variant="outline">
              <QrCode className="h-4 w-4" />
              Catalog QR Code
            </Button>
          </Link>
          <Link href="/admin/products">
            <Button>
              <Plus className="h-4 w-4" />
              Manage Products
            </Button>
          </Link>
        </div>
      </div>

      {isError && (
        <Card className="p-5 border-[#E3BDC0] bg-[#F8EAEB] flex items-center justify-between gap-4">
          <p className="text-sm text-danger font-medium">Unable to load dashboard statistics.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </Card>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-4 flex flex-col gap-3">
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${item.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                {isLoading ? (
                  <Skeleton className="h-7 w-12 mb-1" />
                ) : (
                  <p className="font-display text-3xl font-semibold text-charcoal leading-none">
                    {item.value}
                  </p>
                )}
                <p className="text-xs text-ink-muted mt-1">{item.label}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recently Added Products */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-soft">
          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal">Recently Added Products</h2>
            <p className="text-xs text-ink-muted">Latest additions across all categories.</p>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-maroon hover:text-maroon-dark"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-14 w-full" />
            ))}
          </div>
        ) : !stats?.recentProducts.length ? (
          <div className="p-6">
            <EmptyState
              icon={<Shirt className="h-5 w-5" />}
              title="No products yet"
              description="Start building your digital catalog by adding your first saree, lehenga, or ethnic wear piece."
              action={
                <Link href="/admin/products">
                  <Button>
                    <Plus className="h-4 w-4" /> Add First Product
                  </Button>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory-deep/70 text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {stats.recentProducts.map((item) => {
                  const avail = AVAILABILITY_META[item.availability];
                  return (
                    <tr key={item.id} className="hover:bg-ivory/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-9 rounded-md overflow-hidden border border-border-soft bg-champagne shrink-0">
                            {item.thumbnailUrl && (
                              <img
                                src={item.thumbnailUrl}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-charcoal truncate max-w-[220px]">{item.name}</p>
                            {!item.active && (
                              <span className="text-[11px] text-ink-subtle">Hidden from catalog</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-ink-muted">{item.sku}</td>
                      <td className="px-4 py-3 text-ink-muted">{item.categoryName}</td>
                      <td className="px-4 py-3 font-medium text-charcoal">
                        {item.price !== null ? formatInrPrice(item.price) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={avail.badgeClass}>{avail.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                        {formatShortDate(item.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
