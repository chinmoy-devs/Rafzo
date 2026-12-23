import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/lib/context/CartContext';
import { CatalogProvider } from '@/lib/context/CatalogContext';
import { getBanner, getCatalog, getPosts } from '@/lib/store';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { QuickViewModal } from '@/components/modals/QuickViewModal';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { ToastNotification } from '@/components/common/ToastNotification';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Rafzo | Next-Gen Electronic E-Commerce',
  description:
    'Experience high-performance electronics: flagship lossless headphones, 16" Pro laptops, 5G smartphones, and precision gaming hardware.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [products, banner, posts] = await Promise.all([getCatalog(), getBanner(), getPosts()]);
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Berkshire+Swash&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('rafzo_theme');
                  if (saved === 'light') {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                  } else {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col transition-colors duration-200">
        <CatalogProvider products={products} site={{ banner, hasBlog: posts.length > 0 }}>
          <CartProvider>
            <SmoothScroll>
              {children}
              <CartDrawer />
              <QuickViewModal />
              <ToastNotification />
            </SmoothScroll>
          </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
