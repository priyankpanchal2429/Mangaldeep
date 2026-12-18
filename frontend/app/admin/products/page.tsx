'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Shirt, Eye, EyeOff } from 'lucide-react';
import { useProducts, useProductMutations } from '@/features/products/hooks';
import { useCategories } from '@/features/categories/hooks';
import { ProductPayload } from '@/features/products/api';
import { AvailabilityStatus, Product, ProductImage } from '@/types';
import { AVAILABILITY_META } from '@/lib/constants';
import { formatInrPrice } from '@/lib/formatters';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea, Toggle } from '@/components/ui/FormControls';
import { Badge, Card, EmptyState, Skeleton } from '@/components/ui/Feedback';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { MultiImageManager } from '@/components/admin/ImageUploaders';
import { useToast } from '@/components/ui/Toast';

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

export default function AdminProductsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'true' | 'false'>('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const { data: categories = [] } = useCategories(true);
  const { data: productsData, isLoading } = useProducts({
    q: search.trim() || undefined,
    category: categoryFilter || undefined,
    active: activeFilter,
    page,
    limit: 15,
    sort: 'newest',
  });
  const { createProduct, updateProduct, deleteProduct } = useProductMutations();

  const items = useMemo(() => productsData?.items ?? [], [productsData]);
  const meta = productsData?.meta;

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id ?? '',
    });
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name,
      sku: product.sku,
      description: product.description,
      categoryId: product.categoryId,
      images: product.images,
      price: product.price !== null ? String(product.price) : '',
      colorsText: product.colors.join(', '),
      sizesText: product.sizes.join(', '),
      fabric: product.fabric,
      availability: product.availability,
      featured: product.featured,
      newArrival: product.newArrival,
      popular: product.popular,
      displayOrder: String(product.displayOrder ?? 0),
      active: product.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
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

    const payload: ProductPayload = {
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
    };

    try {
      if (editing) {
        await updateProduct.mutateAsync({ id: editing.id, payload });
        toast.success('Product updated.');
      } else {
        await createProduct.mutateAsync(payload);
        toast.success('Product added to catalog.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save product.');
    }
  };

  const toggleActive = async (product: Product) => {
    try {
      await updateProduct.mutateAsync({ id: product.id, payload: { active: !product.active } });
      toast.success(product.active ? 'Product hidden from customers.' : 'Product activated.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteProduct.mutateAsync(deleting.id);
      toast.success('Product deleted.');
      setDeleting(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">Products</h1>
          <p className="text-sm text-ink-muted mt-1">
            Add, edit, reorder photos, and control availability across your catalog.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-ink-subtle absolute left-3.5 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product name or SKU..."
              className="w-full h-10 rounded-lg border border-border-soft bg-white pl-10 pr-3.5 text-sm focus:border-maroon focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>
          <Select
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value as 'all' | 'true' | 'false');
              setPage(1);
            }}
            aria-label="Filter by visibility"
          >
            <option value="all">All Statuses (Active & Hidden)</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive / Hidden Only</option>
          </Select>
        </div>
      </Card>

      {/* Product Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-16 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Shirt className="h-5 w-5" />}
              title="No matching products"
              description="Try adjusting your search filter or add a new piece to your Mangaldeep catalog."
              action={
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" /> Add Product
                </Button>
              }
            />
          </div>
        ) : (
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
                              <img
                                src={product.images[0].url}
                                alt={product.name}
                                className="h-full w-full object-cover"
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
                            onClick={() => void toggleActive(product)}
                          >
                            {product.active ? <Eye className="h-4 w-4 text-success" /> : <EyeOff className="h-4 w-4 text-ink-subtle" />}
                          </Button>
                          <Button variant="ghost" size="icon" title="Edit product" onClick={() => openEdit(product)}>
                            <Pencil className="h-4 w-4 text-charcoal" />
                          </Button>
                          <Button variant="ghost" size="icon" title="Delete product" onClick={() => setDeleting(product)}>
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
        )}

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border-soft px-5 py-3 text-xs text-ink-muted">
            <span>
              Page {meta.page} of {meta.totalPages} ({meta.total} products)
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add New Product'}
        subtitle="Changes sync automatically to the customer catalog."
        maxWidth="3xl"
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-5">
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
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createProduct.isPending || updateProduct.isPending}>
              {editing ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
        title="Delete Product"
        description={`Are you sure you want to permanently delete "${deleting?.name}" (${deleting?.sku})? All uploaded product images will also be removed from Cloudinary.`}
        confirmLabel="Delete Product"
        loading={deleteProduct.isPending}
      />
    </div>
  );
}
