'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowRight, Coins, MoonStar, Sparkles } from 'lucide-react';
import { fetchProducts, formatNGN, type ClubProduct } from '@/lib/catalog';
import BeddingArt, { Sunburst, Stars } from '@/components/club/BeddingArt';
import SlidingPill from '@/components/club/SlidingPill';

export default function HomePage() {
  const router = useRouter();
  const [products, setProducts] = useState<ClubProduct[]>([]);
  const [source, setSource] = useState<'api' | 'concept'>('concept');
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');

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

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );
  const visible = category === 'All' ? products : products.filter((p) => p.category === category);
  const hero = products.find((p) => p.kind === 'pillow') || products[0];

  const goProduct = (id: number) => {
    const concept = new URLSearchParams(window.location.search).has('concept') ? '?concept=1' : '';
    const url = `/products/${id}${concept}`;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (doc.startViewTransition && !reduced) {
      doc.startViewTransition(() => router.push(url));
    } else {
      router.push(url);
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* Poster hero — type left, stage right, art never over copy. */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-4 px-4 pb-10 pt-7 sm:px-6 lg:grid-cols-2 lg:gap-6 lg:pt-16">
        <div className="relative z-10 animate-rise-in">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 font-display font-bold text-cream-dim">
            <MoonStar size={18} className="text-butter" aria-hidden />
            Deemachiz Beddings presents
          </p>
          <h1 className="mt-4 font-display text-[15.5vw] font-extrabold leading-[0.92] tracking-tight text-cream sm:text-7xl lg:mt-5 lg:text-[6.2rem]">
            SLEEP
            <br />
            LIKE IT&rsquo;S
            <br />
            <span className="text-butter">A CLUB.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg font-semibold leading-relaxed text-cream-dim">
            Pillows you can throw before you buy them. Duvets with stage presence.
            Tap a softness score and play with the product — that is the review.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#shop"
              className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-butter px-7 font-display text-lg font-bold text-ink-900 transition-transform duration-150 ease-club active:scale-[0.97]"
            >
              Shop the club <ArrowRight size={20} aria-hidden />
            </a>
            {hero && (
              <button
                onClick={() => goProduct(hero.id)}
                className="inline-flex min-h-[54px] items-center gap-2 rounded-full border-2 border-line bg-surface px-7 font-display text-lg font-bold text-cream transition-transform duration-150 ease-club active:scale-[0.97]"
              >
                <Sparkles size={20} className="text-butter" aria-hidden />
                Throw the pillow
              </button>
            )}
          </div>
          {source === 'concept' && !loading && (
            <p className="mt-5 inline-block rounded-full bg-surface px-4 py-1.5 text-sm font-black text-cream-faint">
              Concept catalogue — sample products &amp; prices for review
            </p>
          )}
        </div>

        <div className="relative mx-auto aspect-[4/3] w-full max-w-[560px]">
          <Sunburst className="absolute inset-0 m-auto aspect-square w-[92%] animate-spin-slow" opacity={0.2} />
          <Stars className="absolute inset-0 h-full w-full" />
          {hero && (
            <button
              onClick={() => goProduct(hero.id)}
              aria-label={`Open ${hero.name} and play with the pillow`}
              className="absolute inset-0 m-auto w-[86%] animate-bob"
            >
              <BeddingArt product={hero} className="w-full drop-shadow-[0_36px_44px_rgba(0,0,0,0.55)]" />
            </button>
          )}
          <span className="absolute bottom-6 left-2 -rotate-6 rounded-full bg-butter px-4 py-2 font-display font-extrabold text-ink-900 shadow-lg sm:left-8">
            Softness you can throw
          </span>
          <span className="absolute right-2 top-6 rotate-3 rounded-full bg-cream px-4 py-2 font-display font-extrabold text-ink-900 shadow-lg sm:right-8">
            Members only*
          </span>
        </div>
      </section>

      {/* Shop floor */}
      <section id="shop" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-extrabold text-cream sm:text-5xl">Tonight&rsquo;s line-up</h2>
          <SlidingPill options={categories} value={category} onChange={setCategory} label="Filter by category" />
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading products">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-club bg-surface" />
            ))}
          </div>
        ) : (
          <div key={category} className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((p, i) => (
              <article
                key={p.id}
                className="group animate-rise-in overflow-hidden rounded-club border border-line/70 bg-surface"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <button
                  onClick={() => goProduct(p.id)}
                  className="block w-full text-left"
                  aria-label={`View ${p.name}, softness ${p.softness.toFixed(1)}`}
                >
                  <span className="relative block aspect-[4/3] overflow-hidden bg-ink-800">
                    <Sunburst className="absolute inset-0 m-auto aspect-square w-[86%] opacity-70 transition-transform duration-500 ease-club group-hover:rotate-12" opacity={0.13} />
                    {p.imageUrl ? (
                      <Image src={p.imageUrl} alt={p.name} fill className="object-cover" sizes="(max-width: 640px) 100vw, 25vw" />
                    ) : (
                      <span
                        className="absolute inset-0 m-auto w-[88%] transition-transform duration-300 ease-club group-hover:-rotate-2 group-hover:scale-[1.04]"
                        style={{ viewTransitionName: `product-art-${p.id}` } as React.CSSProperties}
                      >
                        <BeddingArt product={p} className="w-full" />
                      </span>
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-ink-950/85 px-3 py-1.5 font-display text-sm font-bold text-butter">
                      Softness {p.softness.toFixed(1)}
                    </span>
                  </span>
                  <span className="block p-5">
                    <span className="text-sm font-black uppercase tracking-[0.14em] text-cream-faint">{p.category}</span>
                    <span className="mt-1 block font-display text-2xl font-extrabold leading-tight text-cream">{p.name}</span>
                    <span className="mt-3 flex items-baseline gap-2">
                      <span className="font-display text-xl font-bold tabular-nums text-cream">{formatNGN(p.price)}</span>
                      {p.source === 'concept' && <span className="text-xs font-black uppercase tracking-wide text-cream-faint">sample price</span>}
                    </span>
                  </span>
                </button>
              </article>
            ))}
          </div>
        )}
        {!loading && visible.length === 0 && (
          <p className="mt-10 rounded-club bg-surface p-8 text-center font-display text-xl font-bold text-cream-dim">
            Nothing on stage in this category yet.
          </p>
        )}
      </section>

      {/* Club coin teaser */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-club-lg border border-line/70 bg-surface px-6 py-10 sm:px-10">
          <Sunburst className="pointer-events-none absolute -right-24 -top-24 aspect-square w-96 animate-spin-slow" opacity={0.16} />
          <div className="relative max-w-xl">
            <h2 className="font-display text-4xl font-extrabold leading-tight text-cream">
              There is a coin hidden in this store.
            </h2>
            <p className="mt-3 text-lg font-semibold text-cream-dim">
              Club points live up top. Tap them, flick the coin, watch it turn itself
              back to face you. We built it because craft.
            </p>
            <button
              onClick={() => window.dispatchEvent(new Event('open-coin'))}
              className="mt-6 inline-flex min-h-[54px] items-center gap-2 rounded-full bg-butter px-7 font-display text-lg font-bold text-ink-900 transition-transform duration-150 ease-club active:scale-[0.97]"
            >
              <Coins size={21} aria-hidden /> Find the coin
            </button>
          </div>
        </div>
        <p className="mt-4 text-sm font-semibold text-cream-faint">*Everyone is a member. That is the trick.</p>
      </section>
    </div>
  );
}
