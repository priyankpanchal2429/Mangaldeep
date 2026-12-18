'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Shirt,
  FolderTree,
  Image as ImageIcon,
  Settings,
  QrCode,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { useAdminLogout, useAdminMe } from '@/features/auth/hooks';
import { useSettings } from '@/features/settings/hooks';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Shirt },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/homepage', label: 'Homepage', icon: ImageIcon },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/qr', label: 'QR Code', icon: QrCode },
];

const MOBILE_DOCK_ITEMS = [
  { href: '/admin', label: 'Home', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Shirt },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/homepage', label: 'Banners', icon: ImageIcon },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isLoginRoute = pathname === '/admin/login';
  const { data: admin, isLoading, isError } = useAdminMe();
  const { data: settings } = useSettings();
  const logout = useAdminLogout();

  useEffect(() => {
    if (!isLoginRoute && !isLoading && isError) {
      router.replace('/admin/login');
    }
  }, [isLoginRoute, isLoading, isError, router]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (isLoading || (!admin && !isError)) {
    return (
      <div className="min-h-screen bg-ivory-deep flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-maroon" />
        <p className="text-sm text-ink-muted">Verifying admin session...</p>
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      toast.success('Signed out safely');
      router.replace('/admin/login');
    } catch {
      toast.error('Failed to log out. Please try again.');
    }
  };

  const brandName = settings?.companyName || 'Mangaldeep';

  const SidebarContent = (
    <div className="flex h-full flex-col bg-maroon-dark text-white">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div>
          <p className="font-sans text-2xl font-extrabold tracking-[-0.04em] text-white lowercase leading-none">
            {brandName}
          </p>
          <p className="text-[10px] text-gold-light text-right mt-0.5">by Ankit Patel</p>
        </div>
        <button
          type="button"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3 overflow-y-auto" aria-label="Admin navigation">
        {NAV_ITEMS.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors duration-150',
                active
                  ? 'bg-white text-maroon font-semibold'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-1">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-white/80 hover:bg-white/10 hover:text-white"
        >
          <span>View catalog</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <div className="px-3.5 py-2 text-xs text-white/60">
          Signed in as <span className="text-gold-light font-medium">{admin.username}</span>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={logout.isPending}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-white/80 hover:bg-white/10 hover:text-white cursor-pointer disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory-deep flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Slide-Over Menu (QR, View Catalog, Sign Out) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[82vw] h-full shadow-elevated">{SidebarContent}</div>
          <div className="flex-1 bg-charcoal/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border-soft bg-white/95 backdrop-blur-md px-4 sm:px-6 h-16">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-soft bg-white text-charcoal hover:bg-ivory-deep cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" strokeWidth={1.8} />
            </button>
            <div className="lg:hidden min-w-0">
              <span className="block font-sans text-lg font-extrabold tracking-[-0.04em] text-maroon leading-none lowercase truncate">
                {brandName}
              </span>
              <span className="block text-[10px] font-medium text-ink-muted text-right leading-tight">
                by Ankit Patel
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={cn(
                'hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium',
                settings?.showPrices
                  ? 'border-[#C3DFCD] bg-[#E9F3ED] text-success'
                  : 'border-border-soft bg-ivory-deep text-maroon'
              )}
            >
              Prices: {settings?.showPrices ? 'Visible' : 'Hidden'}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium',
                settings?.catalogEnabled !== false
                  ? 'border-[#C3DFCD] bg-[#E9F3ED] text-success'
                  : 'border-[#F0CACA] bg-[#FDF2F2] text-danger'
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  settings?.catalogEnabled !== false ? 'bg-success' : 'bg-danger'
                )}
              />
              {settings?.catalogEnabled !== false ? 'Live' : 'Paused'}
            </span>
            <Link
              href="/admin/qr"
              aria-label="Catalog QR code"
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-soft bg-white text-maroon hover:bg-ivory-deep"
            >
              <QrCode className="h-4 w-4" strokeWidth={1.7} />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-28 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating Mobile Bottom Dock (Thumb-Friendly One-Tap Navigation) */}
      <div className="fixed bottom-4 inset-x-0 z-40 lg:hidden flex justify-center px-3 pb-[env(safe-area-inset-bottom)] pointer-events-none">
        <nav
          aria-label="Mobile admin navigation"
          className="pointer-events-auto flex items-center gap-1 rounded-3xl bg-white border border-border-soft px-2 py-2 shadow-[0_12px_32px_rgba(20,26,22,0.12),0_2px_8px_rgba(20,26,22,0.05)] max-w-full"
        >
          {MOBILE_DOCK_ITEMS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-2 min-w-[58px] transition-colors duration-150',
                  active ? 'bg-maroon text-white' : 'text-ink-muted hover:bg-ivory-deep hover:text-charcoal'
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                <span className="text-[10px] font-medium leading-none">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
