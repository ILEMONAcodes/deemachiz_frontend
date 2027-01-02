'use client';

// Home feed, Hollin anatomy (ANATOMY.md §2–3): red poster hero with giant
// condensed SLEEP behind the duvet cutout, New in rail (2 + peek),
// Under ₦50,000 rows, For the bedroom feature cards, Best sellers grid,
// category tiles with real counts. Concept catalogue is badged in the
// hero caption until the backend is connected.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { fetchProducts, formatNGN, HERO_IMAGE, type ShopProduct } from '@/lib/catalog';
import AddButton from '@/components/shop/AddButton';
import ProductCard from '@/components/shop/ProductCard';

function SectionHeader({ title, href = '/products' }: { title: string; href?: string }) {
  return (
    <div className="mb-3.5 mt-7 flex items-baseline justify-between lg:mb-5 lg:mt-12">
      <h2 className="text-xl font-bold tracking-tight text-ink lg:text-[26px]">{title}</h2>
      <Link
        href={href}
        className="group inline-flex items-center gap-1 text-sm font-medium text-brand-500 hover:underline hover:underline-offset-4"
      >
        See all
        <ArrowRight
          size={15}
          aria-hidden
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [source, setSource] = useState<'api' | 'concept'>('concept');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetchProducts().then(({ products: list, source: src }) => {
      if (!alive) return;
      setProducts(list);
      setSource(src);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const sections = useMemo(() => {
    const byId = (id: number) => products.find((p) => p.id === id);
    const pick = (ids: number[], fallback: ShopProduct[]) => {
      const found = ids.map(byId).filter((p): p is ShopProduct => Boolean(p));
      return found.length ? found : fallback;
    };
    const newIn = pick([9001, 9003, 9005, 9007], products.slice(0, 4));
    const under = pick(
      [9001, 9002, 9005],
      products.filter((p) => p.price < 50000).slice(0, 3),
    );
    const best = pick(
      [9002, 9004, 9006, 9008],
      products.length > 4 ? products.slice(4, 8) : products.slice(0, 4),
    );
    const feature = [
      {
        product: byId(9003) || products[0],
        image: HERO_IMAGE,
        ground: '#757449', // olive
      },
      {
        product: byId(9008) || products[1] || products[0],
        image: (byId(9008) || products[1] || products[0])?.imageUrl,
        ground: '#093D46', // deep teal
      },
    ].filter((f) => f.product);

    // Category tiles: counts come from the catalogue itself, never invented.
    const preferred: { name: string; productId: number; ground: string }[] = [
      { name: 'Pillows', productId: 9001, ground: '#C7BCE5' },
      { name: 'Duvets', productId: 9003, ground: '#F0B8BE' },
      { name: 'Sheets', productId: 9005, ground: '#F6DF66' },
      { name: 'Toppers', productId: 9007, ground: '#A7DAB7' },
    ];
    const groups = new Map<string, ShopProduct[]>();
    for (const p of products) {
      const key = p.category;
      groups.set(key, [...(groups.get(key) || []), p]);
    }
    const orderedNames = [
      ...preferred.map((c) => c.name).filter((name) => groups.has(name)),
      ...Array.from(groups.keys()).filter(
        (name) => !preferred.some((c) => c.name.toLowerCase() === name.toLowerCase()),
      ),
    ];
    const rotate = ['#C7BCE5', '#F0B8BE', '#F6DF66', '#A7DAB7', '#7FB8E8', '#B6C3A5'];
    const categories = orderedNames.slice(0, 4).map((name, i) => {
      const items = groups.get(name) || [];
      const pref = preferred.find((c) => c.name.toLowerCase() === name.toLowerCase());
      return {
        name,
        count: items.length,
        ground: pref?.ground || rotate[i % rotate.length],
        product: items.find((p) => p.id === pref?.productId) || items[0],
      };
    });

    return { newIn, under, best, feature, categories };
  }, [products]);

  return (
    <div>
      {/* Hero poster */}
      <section className="relative mt-4 h-[430px] overflow-hidden rounded-[24px] bg-brand-500 sm:h-[480px] lg:h-[600px] lg:rounded-[32px]">
        <h1
          aria-label="Sleep"
          className="absolute inset-x-0 top-3 text-center font-display text-[clamp(104px,32vw,260px)] leading-[0.95] tracking-[0.01em] text-white lg:top-8 lg:text-[290px]"
        >
          SLEEP
        </h1>
        <div className="absolute inset-x-0 bottom-[17%] top-[15%] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE}
            alt="Deemachiz cloud duvet set with pillows"
            className="max-h-full w-[82%] max-w-[580px] object-contain drop-shadow-[0_28px_28px_rgba(17,20,24,0.35)] lg:max-w-[760px]"
          />
        </div>
        <div className="absolute right-[5%] top-[44%] flex aspect-square w-[29%] min-w-[96px] max-w-[148px] flex-col items-center justify-center rounded-full bg-white text-center shadow-lg lg:right-[9%] lg:top-[38%]">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink">New</span>
          <span className="font-display text-[clamp(30px,9vw,46px)] leading-none text-brand-500">
            DROP
          </span>
        </div>
        <div className="absolute inset-x-[18px] bottom-[18px] flex items-end justify-between gap-3 lg:inset-x-8 lg:bottom-8">
          <div className="min-w-0">
            <p className="text-[17px] font-semibold leading-tight text-white lg:text-xl">Cloud duvets</p>
            <p className="mt-0.5 text-[13px] leading-tight text-white/85 lg:text-sm">
              {!loading && source === 'concept'
                ? 'Concept catalogue — sample prices'
                : 'Pillows, duvets & sheets'}
            </p>
          </div>
          <Link
            href="/products"
            className="flex h-[46px] shrink-0 items-center gap-1.5 rounded-full bg-white px-5 text-[15px] font-medium text-ink transition hover:scale-[1.03] hover:bg-pale active:scale-95 lg:h-[52px] lg:px-7"
          >
            Shop now <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </section>

      {loading ? (
        <div aria-label="Loading products">
          <div className="mb-3.5 mt-7 h-6 w-24 animate-pulse rounded-full bg-pale lg:mb-5 lg:mt-12" />
          <div className="flex gap-3 overflow-hidden lg:grid lg:grid-cols-4 lg:gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`aspect-[4/5] w-[46%] shrink-0 animate-pulse rounded-[20px] bg-pale sm:w-[240px] lg:w-auto ${i === 3 ? 'hidden lg:block' : ''}`}
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* New in rail: two cards + peek */}
          <section aria-label="New in">
            <SectionHeader title="New in" />
            <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
              {sections.newIn.map((p) => (
                <ProductCard key={p.id} product={p} className="w-[46%] shrink-0 snap-start sm:w-[240px] lg:w-auto" />
              ))}
            </div>
          </section>

          {/* Under ₦50,000 compact rows */}
          {sections.under.length > 0 && (
            <section aria-label="Under ₦50,000">
              <SectionHeader title="Under ₦50,000" />
              <div className="lg:grid lg:grid-cols-3 lg:gap-4">
                {sections.under.map((p) => (
                  <article
                    key={p.id}
                    data-fly-scope
                    className="flex items-center gap-3.5 py-2 lg:rounded-[20px] lg:bg-white lg:p-4 lg:ring-1 lg:ring-ink/5 lg:transition-shadow lg:hover:shadow-lg"
                  >
                    <Link
                      href={`/products/${p.id}`}
                      className="flex min-w-0 flex-1 items-center gap-3.5"
                      aria-label={`View ${p.name}`}
                    >
                      <span
                        className="grid h-[72px] w-[72px] shrink-0 place-items-center overflow-hidden rounded-2xl"
                        style={{ backgroundColor: p.ground }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          data-fly-img
                          src={p.imageUrl}
                          alt=""
                          loading="lazy"
                          className="max-h-[82%] w-[82%] object-contain drop-shadow-[0_8px_10px_rgba(17,20,24,0.2)]"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-ink">{p.name}</span>
                        <span className="mt-0.5 block text-sm text-neutral-500">{p.category}</span>
                      </span>
                    </Link>
                    <span className="shrink-0 text-[15px] font-medium tabular-nums text-ink">
                      {formatNGN(p.price)}
                    </span>
                    <AddButton product={p} />
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* For the bedroom feature cards */}
          <section aria-label="For the bedroom">
            <SectionHeader title="For the bedroom" />
            <div className="grid gap-3 lg:grid-cols-2 lg:gap-5">
              {sections.feature.map(({ product: p, image, ground }) => (
                <article key={`${p.id}-${ground}`} data-fly-scope className="relative">
                  <Link
                    href={`/products/${p.id}`}
                    className="group relative block aspect-[16/10] overflow-hidden rounded-[20px] lg:aspect-[16/9]"
                    style={{ backgroundColor: ground }}
                    aria-label={`View ${p.name}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      data-fly-img
                      src={image}
                      alt={p.name}
                      loading="lazy"
                      className="absolute inset-0 m-auto max-h-[74%] w-[70%] object-contain drop-shadow-[0_20px_22px_rgba(17,20,24,0.3)] transition-transform duration-300 lg:group-hover:scale-[1.04]"
                    />
                    <span className="absolute bottom-4 left-4 text-[16px] font-semibold text-white lg:text-lg">
                      {p.name}
                    </span>
                    <span className="absolute bottom-4 right-4 text-[15px] font-medium tabular-nums text-white lg:text-lg">
                      {formatNGN(p.price)}
                    </span>
                  </Link>
                  <AddButton product={p} className="absolute right-2.5 top-2.5" />
                </article>
              ))}
            </div>
          </section>

          {/* Best sellers grid */}
          <section aria-label="Best sellers">
            <SectionHeader title="Best sellers" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
              {sections.best.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          {/* Category tiles */}
          <section aria-label="Categories">
            <SectionHeader title="Categories" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
              {sections.categories.map((cat) => (
                <article key={cat.name}>
                  <Link
                    href={`/products?category=${encodeURIComponent(cat.name)}`}
                    aria-label={`Shop ${cat.name}, ${cat.count} items`}
                    className="group block lg:transition-transform lg:duration-300 lg:hover:-translate-y-1"
                  >
                    <span
                      className="relative block aspect-[4/3] overflow-hidden rounded-[20px] transition-shadow duration-300 lg:group-hover:shadow-xl"
                      style={{ backgroundColor: cat.ground }}
                    >
                      {cat.product && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cat.product.imageUrl}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 m-auto max-h-[80%] w-[74%] object-contain drop-shadow-[0_14px_16px_rgba(17,20,24,0.22)] transition-transform duration-300 lg:group-hover:scale-[1.04]"
                        />
                      )}
                    </span>
                    <span className="mt-2 flex items-baseline justify-between">
                      <span className="text-[17px] font-bold text-ink lg:text-xl">{cat.name}</span>
                      <span className="text-sm tabular-nums text-neutral-500">{cat.count}</span>
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
