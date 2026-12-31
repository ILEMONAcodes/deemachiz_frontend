import ShopShell from '@/components/shop/ShopShell';

// Root layout owns providers + cart drawer; the shop layout is the
// Hollin-style shell (header, search, floating glass nav + bag).
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <ShopShell>{children}</ShopShell>;
}
