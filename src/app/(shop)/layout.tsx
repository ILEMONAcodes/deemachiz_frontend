import ClubShell from '@/components/club/ClubShell';

// Fixed Phase 1: this layout previously rendered nested <html><body> plus a
// second CartProvider/CartDrawer. Root layout owns providers + drawer;
// the shop layout is now just the Midnight Sleep Club shell.
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <ClubShell>{children}</ClubShell>;
}
