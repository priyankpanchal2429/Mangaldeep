'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, MoreVertical } from 'lucide-react';
import { Button, Modal } from '@/components/ui';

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

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setGuideOpen(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isStandalone) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          setDeferredPrompt(null);
          return;
        }
        setDeferredPrompt(null);
      } catch {
        setDeferredPrompt(null);
      }
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label="Install app"
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-soft bg-white px-3 text-xs font-medium text-charcoal hover:bg-ivory-deep transition-colors duration-150 cursor-pointer"
      >
        <Download className="h-[18px] w-[18px]" strokeWidth={1.7} />
        <span className="hidden lg:inline">Install</span>
      </button>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Install Mangaldeep"
        subtitle="Add to your home screen for fast one-tap access."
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
                Tap <strong>Add</strong> in the top-right corner to install Mangaldeep.
              </span>
            </li>
          </ol>
        ) : (
          <ol className="space-y-4 text-sm text-charcoal">
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-champagne text-maroon font-semibold text-xs">
                1
              </span>
              <span className="pt-0.5">
                Tap the browser menu{' '}
                <MoreVertical className="inline h-4 w-4 text-maroon mx-0.5" /> in the top corner.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-champagne text-maroon font-semibold text-xs">
                2
              </span>
              <span className="pt-0.5">
                Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
              </span>
            </li>
            <li className="text-xs text-ink-muted pl-10">
              Catalog updates appear automatically — you never need to reinstall.
            </li>
          </ol>
        )}
        <div className="mt-6 flex justify-end">
          <Button variant="primary" size="lg" className="w-full sm:w-auto rounded-xl" onClick={() => setGuideOpen(false)}>
            Got it
          </Button>
        </div>
      </Modal>
    </>
  );
}
