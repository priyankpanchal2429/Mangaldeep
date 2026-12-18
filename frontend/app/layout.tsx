import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Providers } from '@/components/providers/Providers';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Mangaldeep | Traditional Indian Clothing Catalog',
    template: '%s | Mangaldeep',
  },
  description:
    'Explore curated sarees, chaniya choli, blouses, dupattas, lehengas, traditional wear, and ethnic accessories at Mangaldeep. Direct WhatsApp inquiry.',
  applicationName: 'Mangaldeep',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Mangaldeep',
  },
  formatDetection: {
    telephone: true,
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#123524',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen bg-ivory text-charcoal antialiased font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
