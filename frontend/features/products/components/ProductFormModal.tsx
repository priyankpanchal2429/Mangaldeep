'use client';

import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { AvailabilityStatus, Category, Product, ProductImage } from '@/types';
import { ProductPayload } from '@/features/products/api';
import { Button, Input, Modal, Select, Textarea, Toggle, useToast } from '@/components/ui';
import { MultiImageManager } from '@/components/admin/MultiImageManager';
import { cn } from '@/lib/cn';

const STANDARD_PRESET_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
const BLOUSE_PRESET_SIZES = ['32', '34', '36', '38', '40', '42'] as const;

interface ProductFormState {
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  images: ProductImage[];
  price: string;
  colorsText: string;
  sizes: string[];
  fabric: string;
  availability: AvailabilityStatus;
  featured: boolean;
  newArrival: boolean;
  popular: boolean;
  displayOrder: string;
  active: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  sku: '',
  description: '',
  categoryId: '',
  images: [],
  price: '',
  colorsText: '',
  sizes: [],
  fabric: '',
  availability: 'in_stock',
  featured: false,
  newArrival: false,
  popular: false,
  displayOrder: '0',
  active: true,
};

function parseCsvList(input: string): string[] {
  return input
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Product | null;
  categories: Category[];
  saving: boolean;
  onSubmit: (payload: ProductPayload) => Promise<void>;
}

export function ProductFormModal({
  open,
  onClose,
  editing,
  categories,
  saving,
  onSubmit,
}: ProductFormModalProps) {
  const toast = useToast();
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [customSizeInput, setCustomSizeInput] = useState('');

  useEffect(() => {
    if (!open) return;
    setCustomSizeInput('');
    if (editing) {
      setForm({
        name: editing.name,
        sku: editing.sku,
        description: editing.description,
        categoryId: editing.categoryId,
        images: editing.images,
        price: editing.price !== null ? String(editing.price) : '',
        colorsText: editing.colors.join(', '),
        sizes: editing.sizes,
        fabric: editing.fabric,
        availability: editing.availability,
        featured: editing.featured,
        newArrival: editing.newArrival,
        popular: editing.popular,
        displayOrder: String(editing.displayOrder ?? 0),
        active: editing.active,
      });
    } else {
      setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ?? '' });
    }
  }, [open, editing, categories]);

  const toggleSize = (size: string) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const addCustomSize = () => {
    const trimmed = customSizeInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.some((s) => s.toLowerCase() === trimmed.toLowerCase())
        ? prev.sizes
        : [...prev.sizes, trimmed],
    }));
    setCustomSizeInput('');
  };

  const selectedCategory = categories.find((c) => c.id === form.categoryId);
  const isBlouseCategory = Boolean(
    selectedCategory &&
      (selectedCategory.slug.toLowerCase().includes('blouse') ||
        selectedCategory.name.toLowerCase().includes('blouse'))
  );
  const presetSizes = isBlouseCategory ? BLOUSE_PRESET_SIZES : STANDARD_PRESET_SIZES;

  const customSizes = form.sizes.filter(
    (s) =>
      !(presetSizes as readonly string[]).includes(s) && s.toLowerCase() !== 'free size'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.categoryId) {
      toast.error('Please select a category.');
      return;
    }

    const parsedPrice = form.price.trim() === '' ? null : Number(form.price);
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      toast.error('Price must be a valid positive number.');
      return;
    }

    await onSubmit({
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      images: form.images.map((img, i) => ({ ...img, order: i })),
      price: parsedPrice,
      colors: parseCsvList(form.colorsText),
      sizes: form.sizes,
      fabric: form.fabric.trim(),
      availability: form.availability,
      featured: form.featured,
      newArrival: form.newArrival,
      popular: form.popular,
      displayOrder: Math.max(0, Number(form.displayOrder) || 0),
      active: form.active,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Product' : 'Add New Product'}
      subtitle="Changes sync automatically to the customer catalog."
      maxWidth="3xl"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="prod-name"
            label="Product Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Banarasi Katan Silk Saree"
            required
          />
          <Input
            id="prod-sku"
            label="Product Code"
            value={form.sku}
            onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value.toUpperCase() }))}
            placeholder="e.g. MD-SAR-101"
            required
          />
          <Select
            id="prod-category"
            label="Category"
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
            required
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>
          <Input
            id="prod-price"
            type="number"
            min="0"
            step="1"
            label="Price (INR)"
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            placeholder="Leave empty if price on inquiry"
          />
          <Input
            id="prod-fabric"
            label="Fabric Details"
            value={form.fabric}
            onChange={(e) => setForm((f) => ({ ...f, fabric: e.target.value }))}
            placeholder="e.g. Pure Katan Silk with Gold Zari"
          />
          <Select
            id="prod-avail"
            label="Availability Status"
            value={form.availability}
            onChange={(e) => setForm((f) => ({ ...f, availability: e.target.value as AvailabilityStatus }))}
          >
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Limited Piece</option>
            <option value="made_to_order">Made to Order</option>
            <option value="out_of_stock">Out of Stock</option>
          </Select>
          <Input
            id="prod-colors"
            label="Available Colors"
            value={form.colorsText}
            onChange={(e) => setForm((f) => ({ ...f, colorsText: e.target.value }))}
            placeholder="Maroon, Ivory, Gold (comma separated)"
          />
          <div className="space-y-2 sm:col-span-2">
            <label className="block text-xs font-semibold text-charcoal">
              Available Sizes
              <span className="ml-1.5 font-normal text-ink-muted">(tap to select or add custom)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {presetSizes.map((size) => {
                const selected = form.sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    aria-pressed={selected}
                    className={cn(
                      'min-w-[52px] h-11 rounded-2xl border px-3.5 text-sm font-extrabold transition-colors cursor-pointer',
                      selected
                        ? 'bg-maroon border-maroon text-white shadow-xs'
                        : 'bg-surface border-border-soft text-charcoal hover:border-maroon/40'
                    )}
                  >
                    {size}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => toggleSize('Free Size')}
                aria-pressed={form.sizes.some((s) => s.toLowerCase() === 'free size')}
                className={cn(
                  'h-11 rounded-2xl border px-4 text-sm font-bold transition-colors cursor-pointer',
                  form.sizes.some((s) => s.toLowerCase() === 'free size')
                    ? 'bg-maroon border-maroon text-white shadow-xs'
                    : 'bg-surface border-border-soft text-charcoal hover:border-maroon/40'
                )}
              >
                Free Size
              </button>
            </div>

            {/* Custom size input (e.g. Free Size, 38, 40, Unstitched) */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customSizeInput}
                onChange={(e) => setCustomSizeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSize();
                  }
                }}
                placeholder={
                  isBlouseCategory
                    ? 'Write custom blouse size (e.g. 30, 44, Free Size)'
                    : 'Write custom size (e.g. Free Size, 38, Unstitched)'
                }
                className="flex-1 h-10 rounded-xl border border-border-soft bg-surface px-3.5 text-sm text-charcoal placeholder:text-ink-subtle focus:border-maroon focus:outline-none focus:ring-2 focus:ring-maroon/15"
              />
              <button
                type="button"
                onClick={addCustomSize}
                className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-border-soft bg-ivory-deep px-3.5 text-xs font-bold text-charcoal hover:bg-champagne cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                Add
              </button>
            </div>

            {customSizes.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {customSizes.map((size) => (
                  <span
                    key={size}
                    className="inline-flex items-center gap-1 rounded-full bg-champagne px-3 py-1 text-xs font-bold text-maroon"
                  >
                    {size}
                    <button
                      type="button"
                      onClick={() => toggleSize(size)}
                      aria-label={`Remove ${size}`}
                      className="rounded-full p-0.5 hover:bg-maroon/15 cursor-pointer"
                    >
                      <X className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <Textarea
          id="prod-desc"
          label="Product Description"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Describe craftsmanship, embroidery, occasion suitability, and care notes..."
        />

        <MultiImageManager
          images={form.images}
          onChange={(images) => setForm((f) => ({ ...f, images }))}
          productName={form.name}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-border-soft bg-ivory-deep/60 p-4">
          <Toggle
            checked={form.active}
            onChange={(active) => setForm((f) => ({ ...f, active }))}
            label="Active on Catalog"
            description="Visible to customers browsing the PWA"
          />
          <Toggle
            checked={form.featured}
            onChange={(featured) => setForm((f) => ({ ...f, featured }))}
            label="Featured Collection"
            description="Highlight in Homepage Featured section"
          />
          <Toggle
            checked={form.newArrival}
            onChange={(newArrival) => setForm((f) => ({ ...f, newArrival }))}
            label="New Arrival"
            description="Show in New Arrivals section"
          />
          <Toggle
            checked={form.popular}
            onChange={(popular) => setForm((f) => ({ ...f, popular }))}
            label="Popular Piece"
            description="Show in Most Loved / Popular section"
          />
        </div>

        <div className="max-w-[180px]">
          <Input
            id="prod-order"
            type="number"
            min="0"
            label="Display Order"
            value={form.displayOrder}
            onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-soft">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {editing ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
