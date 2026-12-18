'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Save, Image as ImageIcon } from 'lucide-react';
import { useBanners, useBannerMutations } from '@/features/banners/hooks';
import { useSettings, useUpdateSettings } from '@/features/settings/hooks';
import { Banner, BannerPlacement, HomepageSection, ImageAsset } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea, Toggle } from '@/components/ui/FormControls';
import { Badge, Card, EmptyState, Skeleton } from '@/components/ui/Feedback';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { SingleImageUploader } from '@/components/admin/ImageUploaders';
import { useToast } from '@/components/ui/Toast';

export default function AdminHomepagePage() {
  const toast = useToast();
  const { data: banners = [], isLoading: loadingBanners } = useBanners(undefined, true);
  const { createBanner, updateBanner, deleteBanner } = useBannerMutations();
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();

  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<ImageAsset | null>(null);
  const [link, setLink] = useState('/products');
  const [placement, setPlacement] = useState<BannerPlacement>('hero');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [active, setActive] = useState(true);
  const [deleting, setDeleting] = useState<Banner | null>(null);

  useEffect(() => {
    if (settings?.homepageSections) {
      setSections(
        [...settings.homepageSections].sort((a, b) => a.displayOrder - b.displayOrder)
      );
    }
  }, [settings]);

  const openCreate = (targetPlacement: BannerPlacement = 'hero') => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setImage(null);
    setLink('/products');
    setPlacement(targetPlacement);
    setDisplayOrder(String(banners.filter((b) => b.placement === targetPlacement).length + 1));
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setTitle(banner.title);
    setDescription(banner.description);
    setImage(banner.image);
    setLink(banner.link);
    setPlacement(banner.placement);
    setDisplayOrder(String(banner.displayOrder));
    setActive(banner.active);
    setModalOpen(true);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) {
      toast.error('Please upload a banner image.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      image,
      link: link.trim() || '/products',
      placement,
      active,
      displayOrder: Math.max(0, Number(displayOrder) || 0),
    };

    try {
      if (editing) {
        await updateBanner.mutateAsync({ id: editing.id, payload });
        toast.success('Banner updated.');
      } else {
        await createBanner.mutateAsync(payload);
        toast.success('Banner added.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save banner.');
    }
  };

  const handleDeleteBanner = async () => {
    if (!deleting) return;
    try {
      await deleteBanner.mutateAsync(deleting.id);
      toast.success('Banner removed.');
      setDeleting(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete banner.');
    }
  };

  const moveSection = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    setSections(copy.map((s, i) => ({ ...s, displayOrder: i + 1 })));
  };

  const saveSections = async () => {
    try {
      await updateSettings.mutateAsync({
        homepageSections: sections.map((s, i) => ({ ...s, displayOrder: i + 1 })),
      });
      toast.success('Homepage layout saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save layout.');
    }
  };

  const heroBanners = banners.filter((b) => b.placement === 'hero');
  const promoBanners = banners.filter((b) => b.placement === 'promo');

  const renderBannerGrid = (list: Banner[], label: string, targetPlacement: BannerPlacement) => (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-charcoal">{label}</h2>
        <Button variant="outline" size="sm" onClick={() => openCreate(targetPlacement)}>
          <Plus className="h-3.5 w-3.5" /> Add {targetPlacement === 'hero' ? 'Hero' : 'Promo'} Banner
        </Button>
      </div>
      {loadingBanners ? (
        <Skeleton className="h-40 w-full rounded-2xl" />
      ) : list.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-5 w-5" />}
          title={`No ${targetPlacement} banners yet`}
          description="Upload high-resolution ethnic fashion photography to welcome visitors."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((b) => (
            <Card key={b.id} className="overflow-hidden">
              <div className="relative aspect-[16/7] bg-champagne">
                <img src={b.image.url} alt={b.title} className="h-full w-full object-cover" />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <Badge className="bg-white/90 text-charcoal border-border-soft">Order #{b.displayOrder}</Badge>
                  <Badge
                    className={
                      b.active
                        ? 'bg-[#E9F3ED] text-success border-[#C3DFCD]'
                        : 'bg-[#F8EAEB] text-danger border-[#E3BDC0]'
                    }
                  >
                    {b.active ? 'Active' : 'Hidden'}
                  </Badge>
                </div>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-display text-xl font-semibold text-charcoal">{b.title}</h3>
                {b.description && <p className="text-xs text-ink-muted line-clamp-2">{b.description}</p>}
                <p className="text-[11px] font-mono text-ink-subtle truncate">Link: {b.link}</p>
                <div className="pt-2 flex justify-end gap-2 border-t border-border-soft">
                  <Button variant="outline" size="sm" onClick={() => openEdit(b)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger hover:bg-[#F8EAEB]"
                    onClick={() => setDeleting(b)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">Homepage Manager</h1>
        <p className="text-sm text-ink-muted mt-1">
          Control hero banners, promotional highlights, section visibility, and display order.
        </p>
      </div>

      {renderBannerGrid(heroBanners, 'Hero Banners', 'hero')}
      {renderBannerGrid(promoBanners, 'Promotional Banners', 'promo')}

      {/* Section Visibility & Order */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-charcoal">Homepage Section Order</h2>
            <p className="text-xs text-ink-muted">
              Toggle sections on/off, customize headings, and reorder how customers experience your homepage.
            </p>
          </div>
          <Button onClick={() => void saveSections()} loading={updateSettings.isPending}>
            <Save className="h-4 w-4" /> Save Layout
          </Button>
        </div>

        <div className="space-y-3">
          {sections.map((section, idx) => (
            <div
              key={section.key}
              className="rounded-xl border border-border-soft bg-ivory-deep/50 p-4 flex flex-col lg:flex-row lg:items-center gap-4"
            >
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  aria-label="Move section up"
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={idx === sections.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  aria-label="Move section down"
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <span className="w-28 text-xs font-semibold uppercase tracking-wide text-maroon">
                  {section.label}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                <Input
                  value={section.title}
                  onChange={(e) =>
                    setSections((prev) =>
                      prev.map((s) => (s.key === section.key ? { ...s, title: e.target.value } : s))
                    )
                  }
                  placeholder="Section heading"
                  aria-label={`${section.label} heading`}
                />
                <Input
                  value={section.subtitle}
                  onChange={(e) =>
                    setSections((prev) =>
                      prev.map((s) => (s.key === section.key ? { ...s, subtitle: e.target.value } : s))
                    )
                  }
                  placeholder="Optional subtitle"
                  aria-label={`${section.label} subtitle`}
                />
              </div>

              <div className="shrink-0 w-28">
                <Toggle
                  checked={section.enabled}
                  onChange={(enabled) =>
                    setSections((prev) =>
                      prev.map((s) => (s.key === section.key ? { ...s, enabled } : s))
                    )
                  }
                  label={section.enabled ? 'Shown' : 'Hidden'}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Banner' : 'Add Banner'}
        maxWidth="lg"
      >
        <form onSubmit={(e) => void handleSaveBanner(e)} className="space-y-4">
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
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createBanner.isPending || updateBanner.isPending}>
              {editing ? 'Save Changes' : 'Create Banner'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void handleDeleteBanner()}
        title="Delete Banner"
        description={`Remove "${deleting?.title}" from the homepage and delete its image?`}
        confirmLabel="Delete Banner"
        loading={deleteBanner.isPending}
      />
    </div>
  );
}
