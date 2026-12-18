'use client';

import React, { useState } from 'react';
import { Plus, Pencil, Trash2, FolderTree } from 'lucide-react';
import { useCategories, useCategoryMutations } from '@/features/categories/hooks';
import { Category, ImageAsset } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea, Toggle } from '@/components/ui/FormControls';
import { Badge, Card, EmptyState, Skeleton } from '@/components/ui/Feedback';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { SingleImageUploader } from '@/components/admin/ImageUploaders';
import { useToast } from '@/components/ui/Toast';

export default function AdminCategoriesPage() {
  const toast = useToast();
  const { data: categories = [], isLoading } = useCategories(true);
  const { createCategory, updateCategory, deleteCategory } = useCategoryMutations();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<ImageAsset | null>(null);
  const [displayOrder, setDisplayOrder] = useState('0');
  const [active, setActive] = useState(true);

  const [deleting, setDeleting] = useState<Category | null>(null);
  const [reassignId, setReassignId] = useState('');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setImage(null);
    setDisplayOrder(String(categories.length + 1));
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
    setDisplayOrder(String(cat.displayOrder));
    setActive(cat.active);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      description: description.trim(),
      image,
      displayOrder: Math.max(0, Number(displayOrder) || 0),
      active,
    };

    try {
      if (editing) {
        await updateCategory.mutateAsync({ id: editing.id, payload });
        toast.success('Category updated.');
      } else {
        await createCategory.mutateAsync(payload);
        toast.success('Category created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save category.');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    if (deleting.productCount > 0 && !reassignId) {
      toast.error('Please select another category to reassign existing products.');
      return;
    }

    try {
      await deleteCategory.mutateAsync({
        id: deleting.id,
        reassignToCategoryId: deleting.productCount > 0 ? reassignId : undefined,
      });
      toast.success('Category deleted.');
      setDeleting(null);
      setReassignId('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  const reassignmentOptions = categories.filter((c) => c.id !== deleting?.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">Categories</h1>
          <p className="text-sm text-ink-muted mt-1">
            Dynamically powers the customer navigation and product filtering.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree className="h-5 w-5" />}
          title="No categories found"
          description="Create categories such as Sarees, Chaniya Choli, Lehengas, and Dupattas."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Category
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Card key={cat.id} className="overflow-hidden flex flex-col">
              <div className="relative h-36 bg-champagne flex items-center justify-center overflow-hidden">
                {cat.image?.url ? (
                  <img src={cat.image.url} alt={cat.name} className="h-full w-full object-cover" />
                ) : (
                  <FolderTree className="h-8 w-8 text-maroon/40" />
                )}
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <Badge className="bg-white/90 text-charcoal border-border-soft">Order #{cat.displayOrder}</Badge>
                  <Badge
                    className={
                      cat.active
                        ? 'bg-[#E9F3ED] text-success border-[#C3DFCD]'
                        : 'bg-[#F8EAEB] text-danger border-[#E3BDC0]'
                    }
                  >
                    {cat.active ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-charcoal leading-tight">{cat.name}</h2>
                    <p className="text-xs text-ink-muted mt-0.5">{cat.productCount} product(s)</p>
                  </div>
                </div>
                {cat.description && (
                  <p className="text-xs text-ink-muted mt-2 line-clamp-2 flex-1">{cat.description}</p>
                )}
                <div className="mt-4 pt-3 border-t border-border-soft flex items-center justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(cat)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger hover:bg-[#F8EAEB]"
                    onClick={() => {
                      setDeleting(cat);
                      setReassignId('');
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
        maxWidth="lg"
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <Input
            id="cat-name"
            label="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sarees"
            required
          />
          <Textarea
            id="cat-desc"
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description shown on category page..."
          />
          <SingleImageUploader
            label="Category Image"
            folder="categories"
            value={image}
            onChange={setImage}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <Input
              id="cat-order"
              type="number"
              min="0"
              label="Display Order"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
            />
            <div className="pt-4">
              <Toggle
                checked={active}
                onChange={setActive}
                label="Enabled"
                description="Show in customer catalog"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-border-soft">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createCategory.isPending || updateCategory.isPending}>
              {editing ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
        title="Delete Category"
        description={
          deleting && deleting.productCount > 0
            ? `"${deleting.name}" still contains ${deleting.productCount} product(s). Select a target category to reassign them before deleting.`
            : `Delete "${deleting?.name}" permanently?`
        }
        confirmLabel={deleting && deleting.productCount > 0 ? 'Reassign & Delete' : 'Delete Category'}
        loading={deleteCategory.isPending}
      >
        {deleting && deleting.productCount > 0 && (
          <Select
            id="reassign-cat"
            label="Move Existing Products To"
            value={reassignId}
            onChange={(e) => setReassignId(e.target.value)}
            required
          >
            <option value="">Select destination category...</option>
            {reassignmentOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      </ConfirmDialog>
    </div>
  );
}
