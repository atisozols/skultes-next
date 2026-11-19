import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { ClerkProvider } from '@clerk/nextjs';
import dynamic from 'next/dynamic';

const TanstackQueryProvider = dynamic(() => import('@/context/providers/TanstackQueryProvider'), {
  ssr: false,
});

const PhotoVerificationGate = dynamic(() => import('@/components/ui/PhotoVerificationGate'), {
  ssr: false,
});

const EntryRulesConsentGate = dynamic(() => import('@/components/ui/EntryRulesConsentGate'), {
  ssr: false,
});

export const viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
};

export const metadata = {
  metadataBase: new URL('https://ozols.club'),
  title: 'Ozols | Sporta klubs',
  description: 'Vieta, kur satiekas kustība, motivācija un veselīgs dzīvesveids.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16' },
      { url: '/favicon-32x32.png', sizes: '32x32' },
      { url: '/favicon-96x96.png', sizes: '96x96' },
      { url: '/favicon-128x128.png', sizes: '128x128' },
      { url: '/favicon-196x196.png', sizes: '196x196' },
    ],
    apple: [{ url: '/apple-touch-icon.png' }],
    other: [
      {
        url: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        url: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  },

  openGraph: {
    title: 'Ozols | Sporta klubs',
    description: 'Vieta, kur satiekas kustība, motivācija un veselīgs dzīvesveids.',
    url: 'https://ozols.club',
    siteName: 'Ozols | Sporta klubs',
    images: [
      {
        url: '/social-share.png',
        width: 1200,
        height: 630,
        alt: 'Ozols sporta kluba treniņu zāle',
        type: 'image/png',
      },
    ],
    locale: 'lv_LV',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ozols | Sporta klubs',
    description: 'Vieta, kur satiekas kustība, motivācija un veselīgs dzīvesveids.',
    images: ['/social-share.png'],
  },
  other: {
    'color-scheme': 'dark',
    'supported-color-schemes': 'dark',
  },
  manifest: '/site.webmanifest',
};

export default function layout({ children }) {
  return (
    <html lang="lv" className="dark-theme-lock" style={{ colorScheme: 'dark', backgroundColor: '#000000' }}>
      <body className="dark-theme-lock bg-background text-foreground">
        <ClerkProvider>
          <CartProvider>
            <TanstackQueryProvider>
              <div className="dark-theme-lock mx-auto flex min-h-screen w-full flex-col items-center">
                {children}
              </div>
              <PhotoVerificationGate />
              <EntryRulesConsentGate />
            </TanstackQueryProvider>
          </CartProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
