'use client';

import React from 'react';
import { Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { Product } from '@/types';
import { AVAILABILITY_META } from '@/lib/constants';
import { formatInrPrice, optimizeImageUrl } from '@/lib/formatters';
import { Badge, Button } from '@/components/ui';

interface ProductTableProps {
  items: Product[];
  onToggleActive: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

/**
 * Dual responsive product list:
 * - Mobile (< md): clean stacked cards with large thumb-friendly action buttons
 * - Desktop (md+): crisp data table
 */
export function ProductTable({ items, onToggleActive, onEdit, onDelete }: ProductTableProps) {
  return (
    <>
      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-border-soft">
        {items.map((product) => {
          const avail = AVAILABILITY_META[product.availability];
          return (
            <div key={product.id} className="p-4 space-y-3">
              <div className="flex gap-3">
                <div className="h-20 w-16 rounded-xl overflow-hidden border border-border-soft bg-ivory-deep shrink-0">
                  {product.images[0]?.url && (
                    <img
                      src={optimizeImageUrl(product.images[0].url, 160)}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-charcoal leading-snug line-clamp-2">
                      {product.name}
                    </p>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {product.category?.name ?? '—'} • <span className="font-mono">{product.sku}</span>
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-0.5 flex-wrap">
                    <span className="text-sm font-bold text-charcoal tabular-nums">
                      {product.price !== null ? formatInrPrice(product.price) : 'Inquire'}
                    </span>
                    <Badge className={avail.badgeClass}>{avail.label}</Badge>
                  </div>
                </div>
              </div>

              {(product.featured || product.newArrival || product.popular || !product.active) && (
                <div className="flex flex-wrap gap-1.5">
                  {!product.active && (
                    <Badge className="bg-ivory-deep text-ink-muted border-border-soft">Hidden</Badge>
                  )}
                  {product.featured && (
                    <Badge className="bg-champagne text-maroon border-border-soft">Featured</Badge>
                  )}
                  {product.newArrival && (
                    <Badge className="bg-ivory-deep text-maroon border-border-strong">New</Badge>
                  )}
                  {product.popular && (
                    <Badge className="bg-[#E9F3ED] text-success border-[#C3DFCD]">Popular</Badge>
                  )}
                </div>
              )}

              {/* Large 40px+ Thumb-Friendly Actions */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onToggleActive(product)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border-soft bg-ivory-deep text-xs font-medium text-charcoal hover:bg-champagne cursor-pointer"
                >
                  {product.active ? (
                    <>
                      <Eye className="h-3.5 w-3.5 text-success" />
                      Shown
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-ink-muted" />
                      Hidden
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(product)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border-soft bg-white text-xs font-medium text-charcoal hover:bg-ivory-deep cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(product)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#F0CACA] bg-[#FDF2F2] text-xs font-medium text-danger hover:bg-[#FAE5E5] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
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
              <th className="px-4 py-3 font-medium">Availability</th>
              <th className="px-4 py-3 font-medium">Tags</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-soft">
            {items.map((product) => {
              const avail = AVAILABILITY_META[product.availability];
              return (
                <tr key={product.id} className="hover:bg-ivory-deep/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-10 rounded-lg overflow-hidden border border-border-soft bg-ivory-deep shrink-0">
                        {product.images[0]?.url && (
                          <img
                            src={optimizeImageUrl(product.images[0].url, 120)}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-charcoal truncate max-w-[210px]">{product.name}</p>
                        <p className="text-[11px] text-ink-muted">
                          {product.images.length} photo(s) • {product.active ? 'Visible' : 'Hidden'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-muted">{product.sku}</td>
                  <td className="px-4 py-3 text-ink-muted">{product.category?.name ?? '—'}</td>
                  <td className="px-4 py-3 font-semibold text-charcoal tabular-nums">
                    {product.price !== null ? formatInrPrice(product.price) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={avail.badgeClass}>{avail.label}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {product.featured && (
                        <Badge className="bg-champagne text-maroon border-border-soft">Featured</Badge>
                      )}
                      {product.newArrival && (
                        <Badge className="bg-ivory-deep text-maroon border-border-strong">New</Badge>
                      )}
                      {product.popular && (
                        <Badge className="bg-[#E9F3ED] text-success border-[#C3DFCD]">Popular</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title={product.active ? 'Hide from customers' : 'Show to customers'}
                        onClick={() => onToggleActive(product)}
                      >
                        {product.active ? (
                          <Eye className="h-4 w-4 text-success" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-ink-subtle" />
                        )}
                      </Button>
                      <Button variant="ghost" size="icon" title="Edit product" onClick={() => onEdit(product)}>
                        <Pencil className="h-4 w-4 text-charcoal" />
                      </Button>
                      <Button variant="ghost" size="icon" title="Delete product" onClick={() => onDelete(product)}>
                        <Trash2 className="h-4 w-4 text-danger" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
