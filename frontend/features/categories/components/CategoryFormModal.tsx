'use client';

import React, { useEffect, useState } from 'react';
import { Category, ImageAsset } from '@/types';
import { CategoryPayload } from '@/features/categories/api';
import { Button, Input, Modal, Textarea, Toggle } from '@/components/ui';
import { SingleImageUploader } from '@/components/admin/SingleImageUploader';

interface CategoryFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Category | null;
  defaultOrder: number;
  saving: boolean;
  onSubmit: (payload: CategoryPayload) => Promise<void>;
}

export function CategoryFormModal({
  open,
  onClose,
  editing,
  defaultOrder,
  saving,
  onSubmit,
}: CategoryFormModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<ImageAsset | null>(null);
  const [displayOrder, setDisplayOrder] = useState('0');
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setDescription(editing.description);
      setImage(editing.image);
      setDisplayOrder(String(editing.displayOrder));
      setActive(editing.active);
    } else {
      setName('');
      setDescription('');
      setImage(null);
      setDisplayOrder(String(defaultOrder));
      setActive(true);
    }
  }, [open, editing, defaultOrder]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      name: name.trim(),
      description: description.trim(),
      image,
      displayOrder: Math.max(0, Number(displayOrder) || 0),
      active,
    });
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Category' : 'Add Category'} maxWidth="lg">
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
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
        <SingleImageUploader label="Category Image" folder="categories" value={image} onChange={setImage} />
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
            <Toggle checked={active} onChange={setActive} label="Enabled" description="Show in customer catalog" />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-3 border-t border-border-soft">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {editing ? 'Save Changes' : 'Create Category'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
