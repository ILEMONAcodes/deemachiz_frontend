'use client';

// Menu / categories screen (reference second screen): 2-column masonry of
// large saturated colour-block cards, varied heights, big white category
// word top-left inside the card, small count pill, oversized product
// cutout bleeding off the card edges. Counts come from the catalogue
// itself; tapping a card filters the catalog.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { fetchProducts, type ShopProduct } from '@/lib/catalog';

const PREFERRED: { name: string; productId: number; ground: string; height: string }[] = [
  { name: 'Duvets', productId: 9003, ground: '#ED3311', height: 'h-[360px] lg:h-[460px]' },
  { name: 'Pillows', productId: 9001, ground: '#093D46', height: 'h-[280px] lg:h-[380px]' },
  { name: 'Sheets', productId: 9005, ground: '#476184', height: 'h-[300px] lg:h-[420px]' },
  { name: 'Toppers', productId: 9007, ground: '#757449', height: 'h-[380px] lg:h-[480px]' },
];
const ROTATE_GROUNDS = ['#ED3311', '#093D46', '#476184', '#757449', '#C7BCE5', '#F6DF66'];
const ROTATE_HEIGHTS = [
  'h-[320px] lg:h-[420px]',
  'h-[260px] lg:h-[360px]',
  'h-[360px] lg:h-[460px]',
  'h-[300px] lg:h-[400px]',
];

export default function MenuPage() {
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

  const categories = useMemo(() => {
    const groups = new Map<string, ShopProduct[]>();
    for (const p of products) {
      groups.set(p.category, [...(groups.get(p.category) || []), p]);
    }
    const orderedNames = [
      ...PREFERRED.map((c) => c.name).filter((name) => groups.has(name)),
      ...Array.from(groups.keys()).filter(
        (name) => !PREFERRED.some((c) => c.name.toLowerCase() === name.toLowerCase()),
      ),
    ];
    return orderedNames.map((name, i) => {
      const items = groups.get(name) || [];
      const pref = PREFERRED.find((c) => c.name.toLowerCase() === name.toLowerCase());
      return {
        name,
        count: items.length,
        ground: pref?.ground || ROTATE_GROUNDS[i % ROTATE_GROUNDS.length],
        height: pref?.height || ROTATE_HEIGHTS[i % ROTATE_HEIGHTS.length],
        product: items.find((p) => p.id === pref?.productId) || items[0],
      };
    });
  }, [products]);

  return (
    <div>
      <h1 className="mb-1 mt-6 text-[22px] font-bold tracking-tight text-ink lg:mt-10 lg:text-[32px]">Categories</h1>
      {!loading && source === 'concept' && (
        <p className="mb-4 text-sm text-neutral-500">Concept catalogue — sample products &amp; prices</p>
      )}
      {loading ? (
        <div className="columns-2 gap-3 lg:columns-4 lg:gap-5" aria-label="Loading categories">
          {ROTATE_HEIGHTS.map((height, i) => (
            <div key={i} className={`mb-3 animate-pulse break-inside-avoid rounded-[24px] bg-pale lg:mb-5 ${height}`} />
          ))}
        </div>
      ) : (
        <div className="columns-2 gap-3 lg:columns-4 lg:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              aria-label={`Shop ${cat.name}, ${cat.count} items`}
              className={`group relative mb-3 block break-inside-avoid overflow-hidden rounded-[24px] transition-shadow duration-300 hover:shadow-xl lg:mb-5 ${cat.height}`}
              style={{ backgroundColor: cat.ground }}
            >
              <span className="absolute left-4 top-4 z-10 lg:left-5 lg:top-5">
                <span className="block font-display text-[34px] uppercase leading-none tracking-[0.02em] text-white drop-shadow-[0_2px_10px_rgba(17,20,24,0.45)] lg:text-[42px]">
                  {cat.name}
                </span>
                <span className="mt-2.5 inline-block rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-sm">
                  {cat.count} {cat.count === 1 ? 'item' : 'items'}
                </span>
              </span>
              {cat.product && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cat.product.imageUrl}
                  alt=""
                  loading="lazy"
                  className="absolute -bottom-[4%] -right-[22%] w-[118%] max-w-none -rotate-6 object-contain drop-shadow-[0_24px_24px_rgba(17,20,24,0.35)] transition-transform duration-300 lg:-bottom-[2%] lg:-right-[14%] lg:w-[104%] lg:group-hover:rotate-0 lg:group-hover:scale-[1.03]"
                />
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
