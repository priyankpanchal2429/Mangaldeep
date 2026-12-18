'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, ArrowLeft, ArrowRight, Loader2, Image as ImageIcon } from 'lucide-react';
import { uploadsApi } from '@/features/uploads/api';
import { ImageAsset, ProductImage } from '@/types';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/formatters';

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

interface MultiImageManagerProps {
  images: ProductImage[];
  onChange: (next: ProductImage[]) => void;
  productName?: string;
}

export function MultiImageManager({ images, onChange, productName }: MultiImageManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const toast = useToast();

  const normalizeOrders = (list: ProductImage[]) => list.map((img, i) => ({ ...img, order: i }));

  const uploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const remainingSlots = Math.max(0, 12 - images.length);
    if (remainingSlots === 0) {
      toast.error('Maximum 12 images per product.');
      return;
    }

    const batch = files.slice(0, remainingSlots);
    setUploadingCount(batch.length);
    const uploaded: ProductImage[] = [];

    for (const file of batch) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`Skipped "${file.name}" (exceeds 5 MB).`);
        continue;
      }
      try {
        const res = await uploadsApi.uploadImage(file, 'products');
        uploaded.push({
          url: res.url,
          publicId: res.publicId,
          alt: productName || 'Product image',
          order: images.length + uploaded.length,
        });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : `Failed to upload ${file.name}`);
      }
    }

    if (uploaded.length > 0) {
      onChange(normalizeOrders([...images, ...uploaded]));
      toast.success(`Uploaded ${uploaded.length} image(s).`);
    }
    setUploadingCount(0);
    if (inputRef.current) inputRef.current.value = '';
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(normalizeOrders(copy));
  };

  const remove = (index: number) => {
    const copy = images.filter((_, idx) => idx !== index);
    onChange(normalizeOrders(copy));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-charcoal uppercase">
          Product Images ({images.length}/12)
        </span>
        <span className="text-xs text-ink-muted">First image is shown as the main cover</span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          void uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors',
          dragActive ? 'border-maroon bg-maroon/5' : 'border-border-strong bg-ivory-deep/50 hover:bg-champagne/40'
        )}
      >
        {uploadingCount > 0 ? (
          <div className="flex items-center gap-2 text-sm text-maroon font-medium">
            <Loader2 className="h-4 w-4 animate-spin" />
            Uploading {uploadingCount} image(s)...
          </div>
        ) : (
          <>
            <Upload className="h-5 w-5 text-maroon mb-1.5" />
            <p className="text-sm font-medium text-charcoal">Drop product photos here or click to browse</p>
            <p className="text-xs text-ink-muted mt-0.5">JPEG, PNG, WebP, AVIF • Max 5 MB each</p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => void uploadFiles(e.target.files)}
        />
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((img, idx) => (
            <div
              key={`${img.publicId}-${idx}`}
              className="group relative rounded-xl border border-border-soft bg-white overflow-hidden"
            >
              <div className="aspect-[3/4] w-full bg-ivory-deep">
                <img src={img.url} alt={img.alt || `Image ${idx + 1}`} className="h-full w-full object-cover" />
              </div>
              {idx === 0 && (
                <span className="absolute top-2 left-2 rounded-full bg-maroon text-ivory px-2 py-0.5 text-[10px] font-semibold">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => remove(idx)}
                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/95 text-danger border border-border-soft flex items-center justify-center hover:bg-[#F8EAEB] cursor-pointer"
                aria-label="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-center justify-between border-t border-border-soft bg-ivory px-1.5 py-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  className="p-1 text-charcoal disabled:opacity-30 hover:text-maroon cursor-pointer"
                  aria-label="Move image left"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <span className="text-[11px] font-medium text-ink-muted">#{idx + 1}</span>
                <button
                  type="button"
                  disabled={idx === images.length - 1}
                  onClick={() => move(idx, 1)}
                  className="p-1 text-charcoal disabled:opacity-30 hover:text-maroon cursor-pointer"
                  aria-label="Move image right"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
