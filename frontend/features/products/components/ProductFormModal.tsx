'use client';

import React, { useEffect, useState } from 'react';
import { AvailabilityStatus, Category, Product, ProductImage } from '@/types';
import { ProductPayload } from '@/features/products/api';
import { Button, Input, Modal, Select, Textarea, Toggle, useToast } from '@/components/ui';
import { MultiImageManager } from '@/components/admin/MultiImageManager';

interface ProductFormState {
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  images: ProductImage[];
  price: string;
  colorsText: string;
  sizesText: string;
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
  sizesText: '',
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

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        name: editing.name,
        sku: editing.sku,
        description: editing.description,
        categoryId: editing.categoryId,
        images: editing.images,
        price: editing.price !== null ? String(editing.price) : '',
        colorsText: editing.colors.join(', '),
        sizesText: editing.sizes.join(', '),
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
      sizes: parseCsvList(form.sizesText),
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
            label="SKU / Product Code"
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
          <Input
            id="prod-sizes"
            label="Available Sizes"
            value={form.sizesText}
            onChange={(e) => setForm((f) => ({ ...f, sizesText: e.target.value }))}
            placeholder="S, M, L, XL, Free Size (comma separated)"
          />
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
