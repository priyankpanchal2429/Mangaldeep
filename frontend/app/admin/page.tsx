'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  FolderTree,
  Image as ImageIcon,
  Plus,
  QrCode,
  Shirt,
} from 'lucide-react';
import { useDashboardStats } from '@/features/dashboard/hooks';
import { Button, Card, EmptyState, Skeleton } from '@/components/ui';
import { formatInrPrice } from '@/lib/formatters';

const MANAGE_TILES = [
  { href: '/admin/products', label: 'Products', icon: Shirt },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/homepage', label: 'Banners', icon: ImageIcon },
  { href: '/admin/qr', label: 'QR Code', icon: QrCode },
];

export default function AdminDashboardPage() {
  const { data: stats, isLoading, isError, refetch } = useDashboardStats();

  const totalProducts = stats?.totalProducts ?? 0;
  const activeProducts = stats?.activeProducts ?? 0;
  const inactiveProducts = stats?.inactiveProducts ?? 0;
  const totalCategories = stats?.totalCategories ?? 0;

  const shortcutStats = [
    { label: 'Featured', value: stats?.featuredProducts ?? 0 },
    { label: 'New In', value: stats?.newArrivals ?? 0 },
    { label: 'Out of Stock', value: stats?.outOfStockProducts ?? 0 },
  ];

  return (
    <div className="space-y-5 lg:space-y-6">
      {isError && (
        <Card className="flex items-center justify-between gap-4 border-[#F0CACA] bg-[#FDF2F2] p-4">
          <p className="text-sm font-medium text-danger">Unable to load dashboard stats.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </Card>
      )}

      {/* Top Row: Crimson Hero Summary Card + 3 Shortcut Stats */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.3fr_1fr] lg:items-stretch">
        <div className="flex flex-col justify-between gap-5 rounded-[26px] bg-gradient-to-br from-maroon to-maroon-dark p-5 text-white shadow-elevated sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-white/85">Total Catalog Products</p>
              {isLoading ? (
                <div className="mt-2 h-11 w-20 animate-pulse rounded-xl bg-white/20" />
              ) : (
                <p className="mt-1.5 text-[42px] font-extrabold leading-none tracking-[-0.04em] tabular-nums">
                  {totalProducts}
                </p>
              )}
              <p className="mt-2 text-xs text-white/85 tabular-nums">
                {activeProducts} active · {inactiveProducts} hidden
              </p>
            </div>

            <Link
              href="/admin/categories"
              className="shrink-0 rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/30 tabular-nums"
            >
              {totalCategories} categories
            </Link>
          </div>

          <Link
            href="/admin/products"
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-white px-5 text-sm font-extrabold text-[#8B1E24] transition-opacity hover:opacity-95 lg:w-fit lg:px-6"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
            Add New Product
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-1 lg:gap-3">
          {shortcutStats.map((item) => (
            <Link
              key={item.label}
              href="/admin/products"
              className="flex flex-col items-center justify-center rounded-[20px] border border-border-soft bg-surface px-2.5 py-3.5 text-center shadow-soft transition-colors hover:border-border-strong lg:flex-row lg:justify-between lg:px-5 lg:py-4"
            >
              <span className="text-xs font-semibold text-ink-muted lg:text-sm">
                {item.label}
              </span>
              {isLoading ? (
                <Skeleton className="mt-1.5 h-6 w-8 lg:mt-0" />
              ) : (
                <span className="mt-1 text-[22px] font-extrabold leading-none text-charcoal tabular-nums lg:mt-0">
                  {item.value}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* Compact Manage Icon Tiles (tight padding around crisp 26px icons) */}
      <section>
        <h2 className="mb-2.5 text-[15px] font-extrabold tracking-[-0.02em] text-charcoal">
          Manage
        </h2>
        <div className="grid grid-cols-4 gap-2 sm:max-w-md sm:gap-3">
          {MANAGE_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.href}
                href={tile.href}
                className="group flex flex-col items-center gap-1.5 text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border-soft bg-surface text-maroon shadow-soft transition-colors group-hover:border-maroon/40 group-hover:bg-champagne/40">
                  <Icon className="h-[26px] w-[26px]" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold text-charcoal">{tile.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Uncluttered Recently Added List */}
      <section>
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-extrabold tracking-[-0.02em] text-charcoal">
            Recently Added
          </h2>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1 text-xs font-bold text-maroon hover:text-maroon-dark"
          >
            See all
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-[74px] w-full rounded-[20px]" />
            ))}
          </div>
        ) : !stats?.recentProducts.length ? (
          <Card className="p-5">
            <EmptyState
              icon={<Shirt className="h-5 w-5" strokeWidth={1.8} />}
              title="No products yet"
              description="Add your first saree, lehenga, or ethnic wear piece to start your catalog."
              action={
                <Link href="/admin/products">
                  <Button size="lg" className="rounded-full">
                    <Plus className="h-4 w-4" strokeWidth={2.2} />
                    Add first product
                  </Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="space-y-2.5">
            {stats.recentProducts.map((item) => (
              <Link
                key={item.id}
                href="/admin/products"
                className="flex items-center gap-3 rounded-[20px] border border-border-soft bg-surface p-3 shadow-soft transition-colors hover:border-border-strong"
              >
                <div className="flex h-[58px] w-[50px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-border-soft bg-champagne/40 text-maroon/35">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <Shirt className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-charcoal">{item.name}</p>
                  <p className="mt-0.5 truncate text-[11.5px] text-ink-muted">
                    {item.categoryName} · {item.sku}
                  </p>
                </div>

                <span className="shrink-0 text-[13.5px] font-extrabold text-charcoal tabular-nums">
                  {item.price !== null ? formatInrPrice(item.price) : 'Inquire'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
