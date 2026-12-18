'use client';

import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global error boundary caught:', error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ backgroundColor: '#F3F6F4', color: '#141A16', fontFamily: 'system-ui, -apple-system, sans-serif', margin: 0 }}>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ maxWidth: '400px', width: '100%', background: '#FFFFFF', border: '1px solid #E6ECE8', borderRadius: '20px', padding: '32px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#123524', letterSpacing: '-0.04em', margin: '0 0 8px', textTransform: 'lowercase' }}>
              mangaldeep
            </h1>
            <p style={{ fontSize: '14px', color: '#66706A', lineHeight: 1.6, margin: '0 0 20px' }}>
              An unexpected error interrupted the app. Please reload to continue browsing.
            </p>
            <button
              type="button"
              onClick={reset}
              style={{ backgroundColor: '#123524', color: '#FFFFFF', border: 'none', borderRadius: '12px', padding: '12px 24px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
            >
              Reload App
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
