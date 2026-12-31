import type { Metadata, Viewport } from 'next';
import { Anton, Inter } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { BagProvider } from '@/context/BagContext';
import CartDrawer from '@/components/cart/CartDrawer';
import '@/app/globals.css';

// Anton: condensed poster display (hero word, sticker). Inter: UI sans.
const display = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
});
const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: 'Deemachiz Beddings',
  description: 'Pillows, duvets, sheets and toppers from Deemachiz Beddings.',
};

export const viewport: Viewport = {
  themeColor: '#F8FDF9',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="bg-page font-sans text-ink antialiased">
        <AuthProvider>
          <CartProvider>
            <BagProvider>
              {children}
              <CartDrawer />
            </BagProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
