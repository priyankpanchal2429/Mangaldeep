'use client';

import React from 'react';
import { useSettings, useUpdateSettings } from '@/features/settings/hooks';
import { SettingsForm } from '@/features/settings/components/SettingsForm';
import { WebsiteSettings } from '@/types';
import { Skeleton, useToast } from '@/components/ui';

export default function AdminSettingsPage() {
  const toast = useToast();
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const handleSave = async (payload: Partial<WebsiteSettings>) => {
    try {
      await updateSettings.mutateAsync(payload);
      toast.success('Business settings updated across the catalog.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  if (isLoading || !settings) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return <SettingsForm settings={settings} saving={updateSettings.isPending} onSubmit={handleSave} />;
}
