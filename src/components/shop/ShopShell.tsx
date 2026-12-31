'use client';

// Store shell: wordmark + bell, pale search pill, and the floating glass
// bottom nav with detached red bag button (ANATOMY.md §2). Content is
// padded so nothing hides behind the nav. Desktop centres the same
// composition in a ~1100px column.

import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Check, Heart, Home, Search, ShoppingBag, Store, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useBag } from '@/context/BagContext';

const TABS = [
  { href: '/', label: 'Home', icon: Home, match: (path: string) => path === '/' },
  {
    href: '/menu',
    label: 'Menu',
    icon: Store,
    match: (path: string) => path.startsWith('/menu') || path.startsWith('/products'),
  },
  {
    href: '/orders',
    label: 'Orders',
    icon: Heart,
    match: (path: string) => path.startsWith('/orders'),
  },
  {
    href: '/account',
    label: 'Profile',
    icon: User,
    match: (path: string) => path.startsWith('/account'),
  },
];

export default function ShopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { itemCount: serverCount, openCart } = useCart();
  const { conceptCount, toast, showToast } = useBag();
  const bagCount = serverCount + conceptCount;
  const [query, setQuery] = useState('');

  // Sliding active pill: a black indicator measured against the active
  // tab and transitioned between positions (Home <-> Menu slide).
  const tabRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const [pillReady, setPillReady] = useState(false);
  const activeIndex = TABS.findIndex((tab) => tab.match(pathname));

  useLayoutEffect(() => {
    const measure = () => {
      const el = activeIndex >= 0 ? tabRefs.current[activeIndex] : null;
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
      else setPill(null);
    };
    measure();
    const raf = requestAnimationFrame(() => setPillReady(true));
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [activeIndex, pathname]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="mx-auto w-full max-w-[1100px] px-5 pt-5">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-[28px] font-bold leading-none tracking-tight" aria-label="Deemachiz home">
            Deemachiz
          </Link>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => showToast('No notifications yet.')}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-pale text-ink transition-transform active:scale-95"
          >
            <Bell size={20} aria-hidden />
          </button>
        </div>
        <form onSubmit={submitSearch} role="search" className="mt-3.5">
          <label className="flex h-[46px] items-center gap-2.5 rounded-full bg-pale px-4 text-neutral-500 focus-within:ring-2 focus-within:ring-ink/70">
            <Search size={19} aria-hidden className="shrink-0" />
            <span className="sr-only">Search duvets, sheets, pillows</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search duvets, sheets, pillows"
              className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-neutral-500"
            />
          </label>
        </form>
      </header>

      <main className="mx-auto w-full max-w-[1100px] px-5 pb-32">
        {/* Home <-> Menu morph/crossfade (no fixed descendants on either). */}
        <div
          key={pathname === '/' || pathname === '/menu' ? pathname : 'page'}
          className={pathname === '/' || pathname === '/menu' ? 'animate-rise-in' : undefined}
        >
          {children}
        </div>
      </main>

      {/* Floating glass nav + detached red bag */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.875rem+env(safe-area-inset-bottom))] z-40">
        <div className="mx-auto flex w-full max-w-[1100px] items-center gap-2.5 px-4 sm:justify-center">
          <nav
            aria-label="Store"
            className="pointer-events-auto relative flex h-[60px] flex-1 items-center justify-between rounded-full border border-white/60 bg-white/55 p-1.5 shadow-[0_12px_32px_rgba(17,20,24,0.14)] backdrop-blur-xl backdrop-saturate-150 sm:w-[430px] sm:flex-none"
          >
            {pill && (
              <span
                aria-hidden
                className={`absolute top-1.5 h-[46px] rounded-full bg-ink ${
                  pillReady ? 'transition-all duration-300 ease-out' : ''
                }`}
                style={{ left: pill.left, width: pill.width }}
              />
            )}
            {TABS.map((tab, i) => {
              const active = tab.match(pathname);
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  href={tab.href}
                  aria-label={tab.label}
                  aria-current={active ? 'page' : undefined}
                  className={`relative z-10 flex h-[46px] items-center justify-center gap-2 rounded-full transition-colors duration-300 ${
                    active ? 'px-5 text-white' : 'w-12 text-ink hover:bg-white/60'
                  }`}
                >
                  <Icon size={23} strokeWidth={active ? 2.2 : 1.9} aria-hidden />
                  {active && <span className="text-[15px] font-medium">{tab.label}</span>}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            data-bag-button
            aria-label={`Open bag, ${bagCount} item${bagCount === 1 ? '' : 's'}`}
            onClick={openCart}
            className="pointer-events-auto relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-[0_12px_28px_rgba(237,51,17,0.35)] transition-transform active:scale-95"
          >
            <ShoppingBag size={24} strokeWidth={2} aria-hidden />
            {bagCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-[22px] min-w-[22px] place-items-center rounded-full bg-ink px-1 text-xs font-bold tabular-nums text-white">
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-[80] mx-auto flex w-auto max-w-[460px] animate-rise-in items-center gap-2.5 rounded-2xl bg-ink px-5 py-3.5 text-[15px] font-medium text-white shadow-2xl"
        >
          <Check size={19} className="shrink-0" aria-hidden />
          {toast}
        </div>
      )}
    </div>
  );
}
