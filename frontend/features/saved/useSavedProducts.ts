'use client';

import { useCallback, useEffect, useState } from 'react';
import { Product } from '@/types';

const STORAGE_KEY = 'mangaldeep_saved_products_v1';
const CHANGE_EVENT = 'mangaldeep:saved-change';

function readSaved(): Product[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Product[]) : [];
  } catch {
    return [];
  }
}

function writeSaved(items: Product[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors silently
  }
}

/**
 * Local-only Saved / Favorites list stored in browser localStorage.
 * Requires no customer login and never acts as a shopping cart or checkout.
 */
export function useSavedProducts() {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    const sync = () => setItems(readSaved());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isSaved = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  );

  const toggleSaved = useCallback((product: Product) => {
    const current = readSaved();
    const exists = current.some((p) => p.id === product.id);
    const next = exists
      ? current.filter((p) => p.id !== product.id)
      : [product, ...current.filter((p) => p.id !== product.id)];
    writeSaved(next);
    setItems(next);
    return !exists;
  }, []);

  const clearSaved = useCallback(() => {
    writeSaved([]);
    setItems([]);
  }, []);

  return {
    items,
    count: items.length,
    isSaved,
    toggleSaved,
    clearSaved,
  };
}
