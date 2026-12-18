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
      <body style={{ backgroundColor: '#FBF8F3', color: '#1F1B1A', fontFamily: 'system-ui, sans-serif', margin: 0 }}>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ maxWidth: '420px', width: '100%', background: '#FFFFFF', border: '1px solid #E3D5C0', borderRadius: '16px', padding: '32px', textAlign: 'center' }}>
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '28px', color: '#5B1020', margin: '0 0 8px' }}>
              Mangaldeep
            </h1>
            <p style={{ fontSize: '14px', color: '#6E635E', lineHeight: 1.6, margin: '0 0 20px' }}>
              An unexpected error interrupted the application. Please refresh to continue browsing.
            </p>
            <button
              type="button"
              onClick={reset}
              style={{ backgroundColor: '#5B1020', color: '#FBF8F3', border: 'none', borderRadius: '10px', padding: '12px 24px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
            >
              Reload Application
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
