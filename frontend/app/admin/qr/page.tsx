'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, ExternalLink, Copy, QrCode, ShieldCheck } from 'lucide-react';
import { qrApi } from '@/features/qr/api';
import { QUERY_KEYS } from '@/lib/constants';
import { Button } from '@/components/ui/Button';
import { Card, Skeleton } from '@/components/ui/Feedback';
import { useToast } from '@/components/ui/Toast';

export default function AdminQrPage() {
  const toast = useToast();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.qr,
    queryFn: qrApi.getPreview,
  });

  const handleCopy = async () => {
    if (!data?.targetUrl) return;
    try {
      await navigator.clipboard.writeText(data.targetUrl);
      toast.success('Catalog URL copied to clipboard.');
    } catch {
      toast.error('Could not copy URL.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">QR Code Manager</h1>
        <p className="text-sm text-ink-muted mt-1">
          Print this QR code for showroom stands, garment tags, bags, and invitations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-8 flex flex-col items-center justify-center bg-white">
          {isLoading ? (
            <Skeleton className="h-64 w-64 rounded-xl" />
          ) : isError ? (
            <div className="text-center space-y-3">
              <QrCode className="h-10 w-10 text-danger mx-auto" />
              <p className="text-sm text-danger">Failed to generate QR code.</p>
              <Button variant="outline" size="sm" onClick={() => void refetch()}>
                Retry
              </Button>
            </div>
          ) : data ? (
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 rounded-2xl border-2 border-gold/40 bg-white shadow-soft">
                <img
                  src={data.dataUrl}
                  alt="Mangaldeep Customer Catalog QR Code"
                  className="h-60 w-60 object-contain"
                />
              </div>
              <p className="font-display text-2xl font-semibold text-maroon tracking-wide">
                Scan to Explore Mangaldeep
              </p>
            </div>
          ) : null}
        </Card>

        <Card className="p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-charcoal">Target Destination</h2>
            <div className="rounded-xl border border-border-soft bg-ivory-deep p-3.5 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-charcoal truncate">
                {data?.targetUrl ?? 'Loading...'}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <Button variant="ghost" size="icon" onClick={() => void handleCopy()} title="Copy URL">
                  <Copy className="h-4 w-4" />
                </Button>
                {data?.targetUrl && (
                  <a
                    href={data.targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-charcoal hover:bg-champagne"
                    title="Open customer catalog"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#C3DFCD] bg-[#E9F3ED] p-3.5 flex items-start gap-2.5 text-xs text-success">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <p>
                This QR code points strictly to the public customer catalog URL. Admin routes and credentials are never included.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <a href={qrApi.getDownloadUrl('png', 1024)} download="mangaldeep-catalog-qr.png" className="block">
              <Button size="lg" className="w-full">
                <Download className="h-4 w-4" />
                Download High-Res PNG (1024px)
              </Button>
            </a>
            <a href={qrApi.getDownloadUrl('svg', 1024)} download="mangaldeep-catalog-qr.svg" className="block">
              <Button variant="outline" size="lg" className="w-full">
                <Download className="h-4 w-4" />
                Download Print Vector (SVG)
              </Button>
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
