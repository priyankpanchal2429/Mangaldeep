'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useSettings, useUpdateSettings } from '@/features/settings/hooks';
import { ImageAsset } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Toggle } from '@/components/ui/FormControls';
import { Card, Skeleton } from '@/components/ui/Feedback';
import { SingleImageUploader } from '@/components/admin/ImageUploaders';
import { useToast } from '@/components/ui/Toast';

export default function AdminSettingsPage() {
  const toast = useToast();
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const [companyName, setCompanyName] = useState('Mangaldeep');
  const [logo, setLogo] = useState<ImageAsset | null>(null);
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('+918155899991');
  const [whatsappNumber, setWhatsappNumber] = useState('918155899991');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [website, setWebsite] = useState('');
  const [showPrices, setShowPrices] = useState(true);
  const [catalogEnabled, setCatalogEnabled] = useState(true);

  useEffect(() => {
    if (!settings) return;
    setCompanyName(settings.companyName);
    setLogo(settings.logo);
    setDescription(settings.description);
    setPhone(settings.phone);
    setWhatsappNumber(settings.whatsappNumber);
    setEmail(settings.email);
    setAddress(settings.address);
    setInstagram(settings.socialLinks?.instagram ?? '');
    setFacebook(settings.socialLinks?.facebook ?? '');
    setWebsite(settings.socialLinks?.website ?? '');
    setShowPrices(settings.showPrices);
    setCatalogEnabled(settings.catalogEnabled);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings.mutateAsync({
        companyName: companyName.trim(),
        logo,
        description: description.trim(),
        phone: phone.trim(),
        whatsappNumber: whatsappNumber.trim(),
        email: email.trim(),
        address: address.trim(),
        socialLinks: {
          instagram: instagram.trim(),
          facebook: facebook.trim(),
          website: website.trim(),
        },
        showPrices,
        catalogEnabled,
      });
      toast.success('Business settings updated across the catalog.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">Business Settings</h1>
          <p className="text-sm text-ink-muted mt-1">
            Global brand identity, WhatsApp inquiry number, price visibility, and catalog status.
          </p>
        </div>
        <Button type="submit" loading={updateSettings.isPending}>
          <Save className="h-4 w-4" />
          Save Settings
        </Button>
      </div>

      <Card className="p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-charcoal">Catalog Controls</h2>
        <div className="space-y-4 divide-y divide-border-soft">
          <Toggle
            checked={showPrices}
            onChange={setShowPrices}
            label="Show Prices to Customers"
            description="When disabled, prices are stripped from public API responses and replaced with an inquiry prompt."
          />
          <div className="pt-4">
            <Toggle
              checked={catalogEnabled}
              onChange={setCatalogEnabled}
              label="Customer Catalog Live"
              description="Pause browsing temporarily while keeping your WhatsApp inquiry button visible."
            />
          </div>
        </div>
      </Card>

      <Card className="p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-charcoal">Brand Identity</h2>
        <Input
          id="set-name"
          label="Company Name"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          required
        />
        <SingleImageUploader
          label="Company Logo"
          folder="brand"
          value={logo}
          onChange={setLogo}
          hint="Square or horizontal transparent PNG/WebP recommended."
        />
        <Textarea
          id="set-desc"
          label="Company Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short introduction shown in footer and contact page..."
        />
      </Card>

      <Card className="p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-charcoal">Contact & WhatsApp</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="set-phone"
            label="Business Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+918155899991"
          />
          <Input
            id="set-whatsapp"
            label="WhatsApp Number"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="918155899991"
            hint="Include country code (e.g. 918155899991 for India)."
            required
          />
          <Input
            id="set-email"
            type="email"
            label="Business Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contact@mangaldeep.com"
          />
          <Input
            id="set-website"
            label="Website URL"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://..."
          />
        </div>
        <Textarea
          id="set-address"
          label="Store Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter full showroom address..."
        />
      </Card>

      <Card className="p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-2xl font-semibold text-charcoal">Social Media</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="set-ig"
            label="Instagram URL"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="https://instagram.com/..."
          />
          <Input
            id="set-fb"
            label="Facebook URL"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            placeholder="https://facebook.com/..."
          />
        </div>
      </Card>
    </form>
  );
}
