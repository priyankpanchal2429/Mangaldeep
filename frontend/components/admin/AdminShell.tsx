'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Home,
  Shirt,
  FolderTree,
  Image as ImageIcon,
  Settings,
  QrCode,
  LogOut,
  ExternalLink,
  Loader2,
  MoreVertical,
  Moon,
  Sun,
} from 'lucide-react';
import { useAdminLogout, useAdminMe } from '@/features/auth/hooks';
import { useSettings } from '@/features/settings/hooks';
import { useTheme } from '@/components/providers/ThemeProvider';
import { PullToRefresh } from '@/components/providers/PullToRefresh';
import { useToast } from '@/components/ui/Toast';
import { BrandLogo } from '@/components/ui';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Shirt },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/homepage', label: 'Homepage', icon: ImageIcon },
  { href: '/admin/qr', label: 'QR Code', icon: QrCode },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

const MOBILE_DOCK_ITEMS = [
  { href: '/admin', label: 'Home', icon: Home, exact: true },
  { href: '/admin/products', label: 'Products', icon: Shirt },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/homepage', label: 'Banners', icon: ImageIcon },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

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
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (isLoading || (!admin && !isError)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-ivory-deep">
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
  const pageTitle =
    NAV_ITEMS.find((item) =>
      item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
    )?.label || 'Dashboard';

  return (
    <div className="flex min-h-screen bg-ivory-deep">
      <PullToRefresh />
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-[264px] lg:shrink-0">
        <div className="flex h-full flex-col bg-maroon-dark text-white">
          <div className="px-5 py-6">
            <BrandLogo name={brandName} variant="inverse" size="md" />
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Admin navigation">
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
                    'flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm transition-colors duration-150',
                    active
                      ? 'bg-white font-bold text-[#C81E1E]'
                      : 'font-medium text-white/84 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.9} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="space-y-1 border-t border-white/10 p-3">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium text-white/84 hover:bg-white/10 hover:text-white"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-4 w-4" strokeWidth={1.9} />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={logout.isPending}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-white/84 hover:bg-white/10 hover:text-white cursor-pointer disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.9} />
              <span>{logout.isPending ? 'Signing out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-ivory-deep/92 px-4 backdrop-blur-md sm:px-6 lg:border-b lg:border-border-soft lg:bg-surface/95">
          {/* Mobile Brand Logo */}
          <div className="lg:hidden">
            <BrandLogo name={brandName} size="sm" />
          </div>

          {/* Desktop Page Heading */}
          <h2 className="hidden text-xl font-extrabold tracking-[-0.025em] text-charcoal lg:block">
            {pageTitle}
          </h2>

          {/* Desktop Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-border-soft bg-surface text-charcoal transition-colors hover:bg-ivory-deep cursor-pointer lg:inline-flex"
          >
            {isDark ? (
              <Sun className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            )}
          </button>

          {/* Mobile Admin Studio Label + Compact 3-Dot Menu */}
          <div className="relative flex items-center gap-2 lg:hidden" ref={menuRef}>
            <span className="text-[11px] font-bold tracking-[0.02em] text-ink-muted whitespace-nowrap">
              Admin Studio
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="More options"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-soft bg-surface text-charcoal transition-colors hover:bg-champagne/40 cursor-pointer"
            >
              <MoreVertical className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>

            {menuOpen && (
              <div className="md-menu-enter absolute right-0 top-12 z-50 w-[220px] overflow-hidden rounded-2xl border border-border-soft bg-surface py-1.5 shadow-elevated">
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-charcoal hover:bg-ivory-deep cursor-pointer"
                >
                  {isDark ? (
                    <Sun className="h-4 w-4 text-maroon" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 text-maroon" strokeWidth={2} aria-hidden="true" />
                  )}
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>
                <div className="my-1 border-t border-border-soft" />
                <Link
                  href="/admin/qr"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-charcoal hover:bg-ivory-deep"
                >
                  <QrCode className="h-4 w-4 text-maroon" strokeWidth={2} aria-hidden="true" />
                  Catalog QR Code
                </Link>
                <Link
                  href="/"
                  target="_blank"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-charcoal hover:bg-ivory-deep"
                >
                  <ExternalLink className="h-4 w-4 text-maroon" strokeWidth={2} aria-hidden="true" />
                  View Storefront
                </Link>
                <div className="my-1 border-t border-border-soft" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    void handleLogout();
                  }}
                  disabled={logout.isPending}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-maroon hover:bg-ivory-deep cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  {logout.isPending ? 'Signing out...' : 'Sign Out'}
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-2 sm:px-6 lg:p-8 lg:pb-8">
          <div key={pathname} className="md-page-enter">
            {children}
          </div>
          <p className="mt-6 text-center text-[11px] font-medium text-ink-muted tabular-nums">
            {brandName} · © {new Date().getFullYear()} · v
            {process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}
          </p>
        </main>
      </div>

      {/* Floating Pill Bottom Dock (Mobile, icons only) */}
      <div className="pointer-events-none fixed bottom-4 inset-x-0 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)] lg:hidden">
        <nav
          aria-label="Mobile admin navigation"
          className="pointer-events-auto flex w-full max-w-[320px] items-center gap-1 rounded-full border border-border-soft bg-surface/95 p-1.5 shadow-dock backdrop-blur-md"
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
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-11 flex-1 items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 ease-out active:scale-95',
                  active ? 'bg-maroon text-white' : 'text-ink-muted hover:bg-ivory-deep hover:text-charcoal'
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
