'use client';

import React from 'react';
import Link from 'next/link';
import { Shirt, Plus, QrCode, ArrowRight, Settings } from 'lucide-react';
import { useDashboardStats } from '@/features/dashboard/hooks';
import { Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui';
import { AVAILABILITY_META } from '@/lib/constants';
import { formatInrPrice, formatShortDate } from '@/lib/formatters';

export default function AdminDashboardPage() {
  const { data: stats, isLoading, isError, refetch } = useDashboardStats();

  const kpis = [
    { label: 'Total products', value: stats?.totalProducts ?? 0 },
    { label: 'Active', value: stats?.activeProducts ?? 0 },
    { label: 'Inactive', value: stats?.inactiveProducts ?? 0 },
    { label: 'Categories', value: stats?.totalCategories ?? 0 },
    { label: 'Out of stock', value: stats?.outOfStockProducts ?? 0 },
    { label: 'Featured', value: stats?.featuredProducts ?? 0 },
    { label: 'New arrivals', value: stats?.newArrivals ?? 0 },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header + Thumb-Friendly Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl sm:text-3xl font-bold text-charcoal tracking-[-0.025em]">
            Dashboard
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Live overview of your Mangaldeep catalog.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex gap-2.5">
          <Link href="/admin/products" className="col-span-2 sm:col-span-1">
            <Button size="lg" className="w-full sm:w-auto h-11 rounded-xl">
              <Plus className="h-4 w-4" strokeWidth={2} />
              Add product
            </Button>
          </Link>
          <Link href="/admin/qr">
            <Button variant="outline" className="w-full sm:w-auto h-11 rounded-xl">
              <QrCode className="h-4 w-4" strokeWidth={1.7} />
              QR code
            </Button>
          </Link>
          <Link href="/admin/settings" className="sm:hidden">
            <Button variant="outline" className="w-full h-11 rounded-xl">
              <Settings className="h-4 w-4" strokeWidth={1.7} />
              Settings
            </Button>
          </Link>
        </div>
      </div>

      {isError && (
        <Card className="p-4 border-[#F0CACA] bg-[#FDF2F2] flex items-center justify-between gap-4">
          <p className="text-sm text-danger font-medium">Unable to load dashboard stats.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </Card>
      )}

      {/* Clean KPI Grid (2 cols on phone, 4 on tablet, 7 on wide desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        {kpis.map((item) => (
          <Card key={item.label} className="p-4 flex flex-col justify-between gap-1.5">
            <p className="text-xs font-medium text-ink-muted">{item.label}</p>
            {isLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <p className="text-3xl font-bold text-charcoal leading-none tabular-nums">
                {item.value}
              </p>
            )}
          </Card>
        ))}
      </div>

      {/* Recently Added Products */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-border-soft">
          <div>
            <h2 className="font-sans text-lg font-bold text-charcoal tracking-[-0.015em]">
              Recently added
            </h2>
            <p className="text-xs text-ink-muted">Latest pieces across all categories.</p>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-maroon hover:text-maroon-dark shrink-0"
          >
            See all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-16 w-full" />
            ))}
          </div>
        ) : !stats?.recentProducts.length ? (
          <div className="p-5">
            <EmptyState
              icon={<Shirt className="h-5 w-5" strokeWidth={1.6} />}
              title="No products yet"
              description="Add your first saree, lehenga, or ethnic wear piece to start your catalog."
              action={
                <Link href="/admin/products">
                  <Button size="lg" className="rounded-xl">
                    <Plus className="h-4 w-4" /> Add first product
                  </Button>
                </Link>
              }
            />
          </div>
        ) : (
          <>
            {/* Mobile Card List (easy to read one-handed on phone) */}
            <div className="md:hidden divide-y divide-border-soft">
              {stats.recentProducts.map((item) => {
                const avail = AVAILABILITY_META[item.availability];
                return (
                  <Link
                    key={item.id}
                    href="/admin/products"
                    className="flex items-center gap-3 p-4 hover:bg-ivory-deep/50 transition-colors"
                  >
                    <div className="h-14 w-12 rounded-xl overflow-hidden border border-border-soft bg-ivory-deep shrink-0">
                      {item.thumbnailUrl && (
                        <img src={item.thumbnailUrl} alt={item.name} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold text-charcoal truncate">{item.name}</p>
                      <div className="flex items-center gap-2 text-xs text-ink-muted">
                        <span>{item.categoryName}</span>
                        <span>•</span>
                        <span className="font-mono text-[11px]">{item.sku}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-sm font-bold text-charcoal tabular-nums">
                          {item.price !== null ? formatInrPrice(item.price) : 'Inquire'}
                        </span>
                        <Badge className={avail.badgeClass}>{avail.label}</Badge>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-ivory-deep text-xs font-medium text-ink-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Product Code</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Added</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft">
                  {stats.recentProducts.map((item) => {
                    const avail = AVAILABILITY_META[item.availability];
                    return (
                      <tr key={item.id} className="hover:bg-ivory-deep/40">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-9 rounded-lg overflow-hidden border border-border-soft bg-ivory-deep shrink-0">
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
                        <td className="px-4 py-3 font-semibold text-charcoal tabular-nums">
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
          </>
        )}
      </Card>
    </div>
  );
}
