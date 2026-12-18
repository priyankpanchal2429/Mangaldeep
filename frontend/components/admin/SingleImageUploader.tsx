'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { uploadsApi } from '@/features/uploads/api';
import { ImageAsset } from '@/types';
import { useToast } from '@/components/ui/Toast';

interface SingleImageUploaderProps {
  label: string;
  folder: 'products' | 'categories' | 'banners' | 'brand';
  value: ImageAsset | null;
  onChange: (next: ImageAsset | null) => void;
  hint?: string;
}

export function SingleImageUploader({ label, folder, value, onChange, hint }: SingleImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5 MB or smaller.');
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadsApi.uploadImage(file, folder);
      onChange({ url: uploaded.url, publicId: uploaded.publicId, alt: label });
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold tracking-wide text-charcoal uppercase">{label}</span>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-xl border border-dashed border-border-strong bg-ivory-deep/60 p-4"
      >
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-border-soft bg-white flex items-center justify-center">
          {value?.url ? (
            <img src={value.url} alt={value.alt || label} className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="h-6 w-6 text-ink-subtle" />
          )}
          {uploading && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-maroon" />
            </div>
          )}
        </div>

        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-maroon/40 bg-white px-3 py-1.5 text-xs font-medium text-maroon hover:bg-maroon/5 cursor-pointer disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              {value ? 'Replace Image' : 'Upload Image'}
            </button>
            {value && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1 rounded-lg border border-border-soft bg-white px-3 py-1.5 text-xs font-medium text-danger hover:bg-[#F8EAEB] cursor-pointer disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-ink-muted">
            {hint || 'Drag & drop or click to upload. JPEG, PNG, WebP, or AVIF up to 5 MB.'}
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
        </div>
      </div>
    </div>
  );
}
