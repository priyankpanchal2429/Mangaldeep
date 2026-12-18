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
import { cn } from '@/lib/formatters';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Shirt },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/homepage', label: 'Homepage', icon: ImageIcon },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/qr', label: 'QR Code', icon: QrCode },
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
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center gap-3">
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
      toast.success('Signed out safely.');
      router.replace('/admin/login');
    } catch {
      toast.error('Failed to log out. Please try again.');
    }
  };

  const brandName = settings?.companyName || 'Mangaldeep';

  const SidebarContent = (
    <div className="flex h-full flex-col bg-maroon-dark text-ivory">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div>
          <p className="font-display text-2xl font-semibold tracking-wide text-ivory">{brandName}</p>
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold-light">Admin Studio</p>
        </div>
        <button
          type="button"
          className="lg:hidden text-ivory/80 hover:text-ivory cursor-pointer"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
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
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-gold text-maroon-dark font-semibold'
                  : 'text-ivory/80 hover:bg-white/10 hover:text-ivory'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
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
          className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-ivory/80 hover:bg-white/10 hover:text-ivory"
        >
          <span>View Catalog</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <div className="px-3.5 py-2 text-xs text-ivory/60">
          Signed in as <span className="text-gold-light font-medium">{admin.username}</span>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={logout.isPending}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-ivory/80 hover:bg-white/10 hover:text-ivory cursor-pointer disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[82vw] h-full shadow-elevated">{SidebarContent}</div>
          <div className="flex-1 bg-charcoal/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border-soft bg-white/95 backdrop-blur px-4 sm:px-6 h-16">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-soft text-charcoal hover:bg-champagne cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-display text-xl font-semibold text-charcoal lg:hidden">
              {brandName} Admin
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span
              className={cn(
                'hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium',
                settings?.showPrices
                  ? 'border-[#C3DFCD] bg-[#E9F3ED] text-success'
                  : 'border-border-strong bg-champagne text-maroon'
              )}
            >
              Prices: {settings?.showPrices ? 'Visible' : 'Hidden'}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium',
                settings?.catalogEnabled !== false
                  ? 'border-[#C3DFCD] bg-[#E9F3ED] text-success'
                  : 'border-[#E3BDC0] bg-[#F8EAEB] text-danger'
              )}
            >
              Catalog: {settings?.catalogEnabled !== false ? 'Live' : 'Paused'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
