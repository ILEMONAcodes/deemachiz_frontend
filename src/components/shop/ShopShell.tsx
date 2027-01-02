'use client';

// Store shell: wordmark + bell, pale search pill, and the floating glass
// bottom nav with detached red bag button (ANATOMY.md §2). Content is
// padded so nothing hides behind the nav. At lg+ the mobile header and
// bottom nav give way to a sticky glass top bar (nav, search, account,
// red bag pill) and a footer, in a 1280px column.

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

const DESKTOP_LINKS = [
  { href: '/', label: 'Home', match: (path: string) => path === '/' },
  { href: '/products', label: 'Shop', match: (path: string) => path.startsWith('/products') },
  { href: '/menu', label: 'Menu', match: (path: string) => path.startsWith('/menu') },
  { href: '/orders', label: 'Orders', match: (path: string) => path.startsWith('/orders') },
];

const FOOTER_SHOP_LINKS = [
  { href: '/products', label: 'All products' },
  { href: '/products?category=duvets', label: 'Duvets' },
  { href: '/products?category=sheets', label: 'Sheets' },
  { href: '/products?category=pillows', label: 'Pillows' },
  { href: '/products?category=toppers', label: 'Toppers' },
];

const FOOTER_ACCOUNT_LINKS = [
  { href: '/login', label: 'Sign in' },
  { href: '/register', label: 'Create account' },
  { href: '/orders', label: 'Orders' },
  { href: '/account', label: 'Account' },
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
      {/* Desktop top bar (lg+) */}
      <header className="sticky top-0 z-40 hidden border-b border-ink/5 bg-page/80 backdrop-blur-xl lg:block">
        <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center gap-5 px-10 xl:gap-8">
          <Link
            href="/"
            className="shrink-0 text-[26px] font-bold leading-none tracking-tight transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70"
            aria-label="Deemachiz home"
          >
            Deemachiz
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-1">
            {DESKTOP_LINKS.map((link) => {
              const active = link.match(pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`${link.href === '/orders' ? 'hidden xl:block ' : ''}rounded-full px-4 py-2 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70 ${
                    active ? 'bg-ink text-white' : 'text-ink/70 hover:bg-pale hover:text-ink'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <form onSubmit={submitSearch} role="search" className="ml-auto w-full min-w-[190px] max-w-[420px] flex-1">
            <label className="flex h-11 items-center gap-2.5 rounded-full bg-pale px-4 text-neutral-500 transition-shadow focus-within:ring-2 focus-within:ring-ink/70">
              <Search size={18} aria-hidden className="shrink-0" />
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
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => showToast('No notifications yet.')}
            className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-pale text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70 active:scale-95 xl:flex"
          >
            <Bell size={20} aria-hidden />
          </button>
          <Link
            href="/account"
            aria-label="Account"
            aria-current={pathname.startsWith('/account') ? 'page' : undefined}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pale text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70"
          >
            <User size={20} aria-hidden />
          </Link>
          <button
            type="button"
            data-bag-button
            aria-label={`Open bag, ${bagCount} item${bagCount === 1 ? '' : 's'}`}
            onClick={openCart}
            className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-brand-500 px-4 font-medium text-white shadow-[0_8px_20px_rgba(237,51,17,0.28)] transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70 active:scale-95"
          >
            <ShoppingBag size={20} strokeWidth={2} aria-hidden />
            Bag
            <span className="grid h-[22px] min-w-[22px] place-items-center rounded-full bg-ink px-1 text-xs font-bold tabular-nums text-white">
              {bagCount}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile header (<lg) */}
      <header className="mx-auto w-full max-w-[1100px] px-5 pt-5 lg:hidden">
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

      <main className="mx-auto w-full max-w-[1100px] px-5 pb-32 lg:max-w-[1280px] lg:px-10 lg:pb-16">
        {/* Home <-> Menu morph/crossfade (no fixed descendants on either). */}
        <div
          key={pathname === '/' || pathname === '/menu' ? pathname : 'page'}
          className={pathname === '/' || pathname === '/menu' ? 'animate-rise-in' : undefined}
        >
          {children}
        </div>
      </main>

      {/* Desktop footer (lg+) */}
      <footer className="hidden border-t border-ink/5 lg:block">
        <div className="mx-auto w-full max-w-[1280px] px-10 py-12">
          <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-10">
            <div>
              <Link
                href="/"
                className="text-[24px] font-bold leading-none tracking-tight transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70"
                aria-label="Deemachiz home"
              >
                Deemachiz
              </Link>
              <p className="mt-3 text-[15px] text-ink/70">Duvets, sheets, pillows &amp; toppers.</p>
              <p className="mt-2 max-w-[280px] text-sm leading-relaxed text-ink/50">
                Concept catalogue — sample products and prices until the launch catalogue connects.
              </p>
            </div>
            <nav aria-label="Shop">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink/50">Shop</h2>
              <ul className="mt-4 space-y-2.5">
                {FOOTER_SHOP_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[15px] text-ink/70 transition-colors hover:text-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Account">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink/50">Account</h2>
              <ul className="mt-4 space-y-2.5">
                {FOOTER_ACCOUNT_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[15px] text-ink/70 transition-colors hover:text-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink/50">Help</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/70">
                Delivery &amp; returns — details at checkout.
              </p>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink/70">
                Questions about an order?{' '}
                <Link
                  href="/orders"
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:text-brand-500 hover:decoration-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/70"
                >
                  Check Orders
                </Link>{' '}
                for its latest status.
              </p>
            </div>
          </div>
          <div className="mt-12 flex items-center justify-between gap-6 border-t border-ink/5 pt-6 text-sm text-ink/50">
            <p>© {new Date().getFullYear()} Deemachiz Beddings</p>
            <p>Concept catalogue — sample prices until launch catalogue connects.</p>
          </div>
        </div>
      </footer>

      {/* Floating glass nav + detached red bag (mobile only) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.875rem+env(safe-area-inset-bottom))] z-40 lg:hidden">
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
          className="fixed inset-x-4 bottom-24 z-[80] mx-auto flex w-auto max-w-[460px] animate-rise-in items-center gap-2.5 rounded-2xl bg-ink px-5 py-3.5 text-[15px] font-medium text-white shadow-2xl lg:bottom-8 lg:left-auto lg:right-8 lg:mx-0"
        >
          <Check size={19} className="shrink-0" aria-hidden />
          {toast}
        </div>
      )}
    </div>
  );
}
