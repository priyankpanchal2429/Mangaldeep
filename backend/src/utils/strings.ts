import mongoose from 'mongoose';

/**
 * Convert arbitrary human titles into safe URL slugs.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

/**
 * Canonical SKU format: trimmed uppercase string with safe characters.
 */
export function normalizeSku(sku: string): string {
  return sku.trim().toUpperCase().replace(/\s+/g, '-');
}

/**
 * Escape user input before building MongoDB RegExp queries.
 */
export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id;
}

/**
 * Keep only digits for wa.me links (e.g. "+91 81558 99991" -> "918155899991").
 */
export function sanitizeWhatsappNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}
