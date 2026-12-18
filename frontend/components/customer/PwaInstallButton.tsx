'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share, PlusSquare } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PwaInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(ua));

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-champagne/70 px-3 py-1.5 text-xs font-medium text-maroon hover:bg-champagne transition-colors cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Install App</span>
      </button>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Install Mangaldeep Catalog"
        subtitle="Add this catalog to your home screen for quick browsing anytime."
        maxWidth="md"
      >
        {isIos ? (
          <ol className="space-y-4 text-sm text-charcoal">
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-champagne text-maroon font-semibold text-xs">
                1
              </span>
              <span className="pt-0.5">
                Tap the <strong>Share</strong> icon{' '}
                <Share className="inline h-4 w-4 text-maroon mx-0.5" /> in Safari&apos;s toolbar.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-champagne text-maroon font-semibold text-xs">
                2
              </span>
              <span className="pt-0.5">
                Scroll down and select <strong>Add to Home Screen</strong>{' '}
                <PlusSquare className="inline h-4 w-4 text-maroon mx-0.5" />.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-champagne text-maroon font-semibold text-xs">
                3
              </span>
              <span className="pt-0.5">
                Tap <strong>Add</strong> in the top-right corner to launch Mangaldeep as an app.
              </span>
            </li>
          </ol>
        ) : (
          <div className="space-y-3 text-sm text-ink-muted leading-relaxed">
            <p>
              Open your browser menu (three dots) and choose <strong>Install app</strong> or{' '}
              <strong>Add to Home screen</strong>.
            </p>
            <p>
              Catalog updates from Mangaldeep appear automatically — you never need to reinstall.
            </p>
          </div>
        )}
        <div className="mt-6 flex justify-end">
          <Button variant="primary" onClick={() => setGuideOpen(false)}>
            Got It
          </Button>
        </div>
      </Modal>
    </>
  );
}
