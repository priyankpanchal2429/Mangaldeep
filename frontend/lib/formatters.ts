/**
 * Format INR currency safely.
 */
export function formatInrPrice(price: number | null | undefined): string {
  if (price === null || price === undefined || Number.isNaN(price)) return '';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Format ISO date string in Indian locale.
 */
export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

/**
 * Format Indian phone numbers cleanly (e.g. +918155899991 -> +91 81558 99991).
 */
export function formatDisplayPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return raw;
}

const DEFAULT_VIEW_LABELS = ['Full Look', 'Back & Drape', 'Close-Up', 'Side View'] as const;

/**
 * Returns a clean angle/view label for a product image pill & counter.
 * Falls back to smart labels when alt is blank, generic, or duplicates the product name.
 */
export function getProductImageLabel(
  alt: string | undefined,
  index: number,
  productName?: string
): string {
  const fallback = DEFAULT_VIEW_LABELS[index] ?? `View ${index + 1}`;
  const cleaned = (alt || '').trim();
  if (!cleaned) return fallback;
  if (cleaned.toLowerCase() === 'product image') return fallback;
  if (productName && cleaned.toLowerCase() === productName.trim().toLowerCase()) {
    return fallback;
  }
  return cleaned;
}

/**
 * Injects Cloudinary auto-format, auto-quality, and max-width transforms
 * to avoid downloading multi-megabyte originals for cards and thumbnails.
 * Leaves non-Cloudinary or already-transformed URLs untouched.
 */
export function optimizeImageUrl(url: string | undefined, width: number): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto:good,w_${width},c_limit/`);
}

/**
 * Single source of truth for identifying blouse categories on both Admin and User sides.
 */
export function isBlouseCategory(category?: { slug?: string; name?: string } | null): boolean {
  if (!category) return false;
  return (
    Boolean(category.slug?.toLowerCase().includes('blouse')) ||
    Boolean(category.name?.toLowerCase().includes('blouse'))
  );
}
