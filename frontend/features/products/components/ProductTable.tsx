'use client';

import React from 'react';
import { Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { Product } from '@/types';
import { AVAILABILITY_META } from '@/lib/constants';
import { formatInrPrice } from '@/lib/formatters';
import { Badge, Button } from '@/components/ui';

interface ProductTableProps {
  items: Product[];
  onToggleActive: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductTable({ items, onToggleActive, onEdit, onDelete }: ProductTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-ivory-deep/70 text-[11px] uppercase tracking-wider text-ink-muted">
          <tr>
            <th className="px-5 py-3 font-semibold">Product</th>
            <th className="px-4 py-3 font-semibold">SKU</th>
            <th className="px-4 py-3 font-semibold">Category</th>
            <th className="px-4 py-3 font-semibold">Price</th>
            <th className="px-4 py-3 font-semibold">Availability</th>
            <th className="px-4 py-3 font-semibold">Tags</th>
            <th className="px-5 py-3 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-soft">
          {items.map((product) => {
            const avail = AVAILABILITY_META[product.availability];
            return (
              <tr key={product.id} className="hover:bg-ivory/60">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-10 rounded-md overflow-hidden border border-border-soft bg-champagne shrink-0">
                      {product.images[0]?.url && (
                        <img src={product.images[0].url} alt={product.name} className="h-full w-full object-cover" />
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
                <td className="px-4 py-3 font-medium text-charcoal">
                  {product.price !== null ? formatInrPrice(product.price) : '—'}
                </td>
                <td className="px-4 py-3">
                  <Badge className={avail.badgeClass}>{avail.label}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {product.featured && (
                      <Badge className="bg-champagne text-maroon border-border-strong">Featured</Badge>
                    )}
                    {product.newArrival && (
                      <Badge className="bg-[#F7F1E5] text-gold-dark border-gold/40">New</Badge>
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
  );
}
