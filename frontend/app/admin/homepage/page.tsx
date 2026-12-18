'use client';

import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import { useBanners, useBannerMutations } from '@/features/banners/hooks';
import { BannerPayload } from '@/features/banners/api';
import { BannerFormModal } from '@/features/banners/components/BannerFormModal';
import { HomepageSectionsEditor } from '@/features/banners/components/HomepageSectionsEditor';
import { useSettings, useUpdateSettings } from '@/features/settings/hooks';
import { Banner, BannerPlacement, HomepageSection } from '@/types';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Skeleton, useToast } from '@/components/ui';

export default function AdminHomepagePage() {
  const toast = useToast();
  const { data: banners = [], isLoading: loadingBanners } = useBanners(undefined, true);
  const { createBanner, updateBanner, deleteBanner } = useBannerMutations();
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [targetPlacement, setTargetPlacement] = useState<BannerPlacement>('hero');
  const [deleting, setDeleting] = useState<Banner | null>(null);

  const handleSaveBanner = async (payload: BannerPayload) => {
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

  const handleSaveSections = async (homepageSections: HomepageSection[]) => {
    try {
      await updateSettings.mutateAsync({ homepageSections });
      toast.success('Homepage layout saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save layout.');
    }
  };

  const heroBanners = banners.filter((b) => b.placement === 'hero');
  const promoBanners = banners.filter((b) => b.placement === 'promo');

  const renderBannerGrid = (list: Banner[], label: string, placement: BannerPlacement) => (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-charcoal">{label}</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setEditing(null);
            setTargetPlacement(placement);
            setModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5" /> Add {placement === 'hero' ? 'Hero' : 'Promo'} Banner
        </Button>
      </div>
      {loadingBanners ? (
        <Skeleton className="h-40 w-full rounded-2xl" />
      ) : list.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-5 w-5" />}
          title={`No ${placement} banners yet`}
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
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(b);
                      setTargetPlacement(b.placement);
                      setModalOpen(true);
                    }}
                  >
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

      <HomepageSectionsEditor
        initialSections={settings?.homepageSections}
        saving={updateSettings.isPending}
        onSave={handleSaveSections}
      />

      <BannerFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        defaultPlacement={targetPlacement}
        defaultOrder={banners.filter((b) => b.placement === targetPlacement).length + 1}
        saving={createBanner.isPending || updateBanner.isPending}
        onSubmit={handleSaveBanner}
      />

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
