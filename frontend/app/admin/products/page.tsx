'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Search, Shirt } from 'lucide-react';
import { useProducts, useProductMutations } from '@/features/products/hooks';
import { useCategories } from '@/features/categories/hooks';
import { ProductPayload } from '@/features/products/api';
import { ProductFormModal } from '@/features/products/components/ProductFormModal';
import { ProductTable } from '@/features/products/components/ProductTable';
import { Product } from '@/types';
import { Button, Card, ConfirmDialog, EmptyState, Select, Skeleton, useToast } from '@/components/ui';

export default function AdminProductsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'true' | 'false'>('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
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
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setModalOpen(true);
  };

  const handleSave = async (payload: ProductPayload) => {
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
              placeholder="Search by product name or product code..."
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
          <ProductTable
            items={items}
            onToggleActive={(p) => void toggleActive(p)}
            onEdit={openEdit}
            onDelete={setDeleting}
          />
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

      <ProductFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        categories={categories}
        saving={createProduct.isPending || updateProduct.isPending}
        onSubmit={handleSave}
      />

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
