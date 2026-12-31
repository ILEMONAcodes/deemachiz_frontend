'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, LayoutGrid, ShoppingBag, User, Coins } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import CoinOverlay from './CoinOverlay';

/**
 * Midnight Sleep Club shell: sticky header with the points chip (tap = coin),
 * floating pill bottom nav with sliding butter highlight, club footer.
 * Untouched legacy shop pages keep a light panel so they don't break;
 * home + PDP are full club surfaces.
 */
export default function ClubShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { itemCount, openCart, isOpen } = useCart();
  const [coinOpen, setCoinOpen] = useState(false);

  useEffect(() => {
    const open = () => setCoinOpen(true);
    window.addEventListener('open-coin', open);
    return () => window.removeEventListener('open-coin', open);
  }, []);

  const isClubSurface = pathname === '/' || pathname.startsWith('/products/');

  const tabs = [
    { key: 'home', label: 'Home', icon: Home, active: pathname === '/', action: () => router.push('/') },
    { key: 'shop', label: 'Shop', icon: LayoutGrid, active: pathname.startsWith('/products'), action: () => router.push('/products') },
    { key: 'bag', label: 'Bag', icon: ShoppingBag, active: isOpen, action: openCart },
    { key: 'account', label: 'Account', icon: User, active: pathname.startsWith('/account'), action: () => router.push('/account') },
  ];
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.active));
  const navRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const btn = tabRefs.current[activeIndex];
      if (btn) setBox({ x: btn.offsetLeft, w: btn.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    const t = setTimeout(measure, 350);
    return () => {
      window.removeEventListener('resize', measure);
      clearTimeout(t);
    };
  }, [activeIndex]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-ink-950">
      <header className="sticky top-0 z-40 border-b border-line/60 bg-ink-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Deemachiz Beddings home">
            <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
              <circle cx="20" cy="20" r="19" fill="#ffce3d" />
              <path d="M26 9a11 11 0 1 0 7 19 13 13 0 0 1-7-19z" fill="#171021" />
            </svg>
            <span className="leading-none">
              <span className="block whitespace-nowrap font-display text-lg font-extrabold tracking-tight text-cream sm:text-xl">DEEMACHIZ</span>
              <span className="block whitespace-nowrap text-[10px] font-black uppercase tracking-[0.14em] text-butter sm:text-[11px] sm:tracking-[0.18em]">Midnight Sleep Club</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCoinOpen(true)}
              aria-label="Deemachiz Club points, 2,480 sample points. Tap to play with the coin."
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-2 border-butter/70 px-3.5 font-display font-bold text-butter sm:px-4 transition-transform duration-150 ease-club hover:bg-butter hover:text-ink-900 active:scale-[0.97]"
            >
              <Coins size={19} aria-hidden />
              <span className="tabular-nums">2,480 pts</span>
            </button>
            <button
              onClick={openCart}
              aria-label={`Open bag, ${itemCount} items`}
              className="relative hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-surface text-cream transition-transform duration-150 ease-club active:scale-[0.97] sm:inline-flex"
            >
              <ShoppingBag size={20} aria-hidden />
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-butter px-1 text-xs font-black text-ink-900">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-28">
        {isClubSurface ? (
          children
        ) : (
          <div className="bg-slate-50 text-slate-900 [&_h1]:text-slate-900">{children}</div>
        )}
      </main>

      <footer className="border-t border-line/60 pb-32 pt-10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-extrabold text-cream">DEEMACHIZ</p>
            <p className="mt-2 max-w-xs font-semibold text-cream-faint">
              Bedding you can play with. Members sleep better — that is the whole club rule.
            </p>
          </div>
          <nav aria-label="Shop" className="flex flex-col gap-2 font-bold text-cream-dim">
            <Link href="/products" className="hover:text-butter">Shop all bedding</Link>
            <Link href="/cart" className="hover:text-butter">Your bag</Link>
            <Link href="/orders" className="hover:text-butter">Orders</Link>
            <Link href="/account" className="hover:text-butter">Account</Link>
          </nav>
          <div className="font-semibold text-cream-faint">
            <p className="font-display text-lg font-bold text-cream">The hidden gem</p>
            <p className="mt-1">Tap your points up top. Flick the coin. Almost nobody finds it — now you have.</p>
          </div>
        </div>
      </footer>

      {/* Floating pill bottom nav — sliding highlight, Raycash-style. */}
      <nav
        aria-label="Main"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2"
      >
        <div ref={navRef} className="relative flex gap-1 rounded-full border border-line bg-ink-900/95 p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.55)] backdrop-blur">
          {box && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 bottom-1.5 rounded-full bg-butter transition-all duration-300 ease-club"
              style={{ transform: `translateX(${box.x - 6}px)`, width: box.w }}
            />
          )}
          {tabs.map((tab, i) => {
            const Icon = tab.icon;
            const active = i === activeIndex;
            return (
              <button
                key={tab.key}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                onClick={tab.action}
                aria-current={active ? 'page' : undefined}
                aria-label={tab.key === 'bag' ? `Bag, ${itemCount} items` : tab.label}
                className={`relative z-10 flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-full px-4 font-display text-[13px] font-bold transition-colors duration-200 active:scale-[0.97] sm:px-6 ${
                  active ? 'text-ink-900' : 'text-cream-dim hover:text-cream'
                }`}
              >
                <span className="relative">
                  <Icon size={21} aria-hidden />
                  {tab.key === 'bag' && itemCount > 0 && (
                    <span className={`absolute -right-3 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-black ${active ? 'bg-ink-900 text-butter' : 'bg-butter text-ink-900'}`}>
                      {itemCount}
                    </span>
                  )}
                </span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <CoinOverlay open={coinOpen} onClose={() => setCoinOpen(false)} />
    </div>
  );
}
