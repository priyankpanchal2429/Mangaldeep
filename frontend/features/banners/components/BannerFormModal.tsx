'use client';

import React, { useEffect, useState } from 'react';
import { Banner, BannerPlacement, ImageAsset } from '@/types';
import { BannerPayload } from '@/features/banners/api';
import { Button, Input, Modal, Select, Textarea, Toggle, useToast } from '@/components/ui';
import { SingleImageUploader } from '@/components/admin/SingleImageUploader';

interface BannerFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Banner | null;
  defaultPlacement: BannerPlacement;
  defaultOrder: number;
  saving: boolean;
  onSubmit: (payload: BannerPayload) => Promise<void>;
}

export function BannerFormModal({
  open,
  onClose,
  editing,
  defaultPlacement,
  defaultOrder,
  saving,
  onSubmit,
}: BannerFormModalProps) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<ImageAsset | null>(null);
  const [link, setLink] = useState('/products');
  const [placement, setPlacement] = useState<BannerPlacement>('hero');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [active, setActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description);
      setImage(editing.image);
      setLink(editing.link);
      setPlacement(editing.placement);
      setDisplayOrder(String(editing.displayOrder));
      setActive(editing.active);
    } else {
      setTitle('');
      setDescription('');
      setImage(null);
      setLink('/products');
      setPlacement(defaultPlacement);
      setDisplayOrder(String(defaultOrder));
      setActive(true);
    }
  }, [open, editing, defaultPlacement, defaultOrder]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 2) {
      const msg = 'Please enter a banner heading (at least 2 characters).';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!image) {
      const msg = 'Please upload a banner image before creating the banner.';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      image,
      link: link.trim() || '/products',
      placement,
      active,
      displayOrder: Math.max(0, Number(displayOrder) || 0),
    });
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Banner' : 'Add Banner'} maxWidth="lg">
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {formError && (
          <div className="rounded-xl border border-[#E3BDC0] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-semibold text-danger">
            {formError}
          </div>
        )}
        <Input
          id="ban-title"
          label="Heading"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Bridal Heritage Collection"
          required
        />
        <Textarea
          id="ban-desc"
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short elegant caption..."
        />
        <SingleImageUploader
          label="Banner Image"
          folder="banners"
          value={image}
          onChange={setImage}
          hint="Recommended aspect ratio 16:7 or wide landscape photography."
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            id="ban-placement"
            label="Placement"
            value={placement}
            onChange={(e) => setPlacement(e.target.value as BannerPlacement)}
          >
            <option value="hero">Hero Banner</option>
            <option value="promo">Promo Banner</option>
          </Select>
          <Input
            id="ban-order"
            type="number"
            min="0"
            label="Display Order"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
          />
          <Input
            id="ban-link"
            label="Target Link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="/products?featured=true"
          />
        </div>
        <Toggle
          checked={active}
          onChange={setActive}
          label="Active"
          description="Display this banner on the live customer homepage"
        />
        <div className="flex justify-end gap-3 pt-3 border-t border-border-soft">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {editing ? 'Save Changes' : 'Create Banner'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
