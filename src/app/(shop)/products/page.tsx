'use client';

// Catalog: same colour-block cards as home, category chips + search from
// the shell (?category= / ?q=), concept fallback badged until the backend
// is connected.

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { fetchProducts, type ShopProduct } from '@/lib/catalog';
import ProductCard from '@/components/shop/ProductCard';

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const queryParam = searchParams.get('q') || '';

  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [source, setSource] = useState<'api' | 'concept'>('concept');
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('latest');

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

  useEffect(() => {
    setSelectedCategory(categoryParam || 'All');
  }, [categoryParam]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const visible = useMemo(() => {
    const q = queryParam.trim().toLowerCase();
    const filtered = products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
    switch (sortBy) {
      case 'price-low':
        return [...filtered].sort((a, b) => a.price - b.price);
      case 'price-high':
        return [...filtered].sort((a, b) => b.price - a.price);
      case 'name':
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return filtered;
    }
  }, [products, selectedCategory, queryParam, sortBy]);

  return (
    <div className="pt-6 lg:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-ink lg:text-[34px]">
            {selectedCategory === 'All' ? 'Shop all' : selectedCategory}
          </h1>
          {!loading && source === 'concept' && (
            <p className="mt-1 text-sm text-neutral-500">
              Concept catalogue — sample products &amp; prices
            </p>
          )}
          {queryParam && (
            <p className="mt-1 text-sm text-neutral-500">
              Results for “{queryParam}”
            </p>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm text-neutral-500">
          Sort
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="h-10 cursor-pointer rounded-full bg-pale px-3.5 font-medium text-ink outline-none transition-colors hover:bg-pale/70 hover:ring-1 hover:ring-ink/10"
            aria-label="Sort products"
          >
            <option value="latest">Latest</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>

      <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0" role="group" aria-label="Filter by category">
        {categories.map((cat) => {
          const active = selectedCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(cat)}
              className={`h-10 shrink-0 rounded-full px-4 text-[15px] font-medium transition hover:-translate-y-px ${
                active ? 'bg-ink text-white hover:bg-ink/90' : 'bg-pale text-ink hover:bg-pale/70 hover:ring-1 hover:ring-ink/10'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5" aria-label="Loading products">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-[20px] bg-pale" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-10 rounded-[24px] bg-pale px-6 py-14 text-center">
          <h2 className="text-xl font-bold text-ink">Nothing here yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-neutral-500">
            No products match this filter. Try another category or search.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="mt-5 h-11 rounded-full bg-ink px-6 font-medium text-white transition hover:bg-ink/90 active:scale-95"
          >
            Show everything
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 gap-3 pt-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5 lg:pt-10" aria-label="Loading products">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-[20px] bg-pale" />
          ))}
        </div>
      }
    >
      <ProductsCatalogContent />
    </Suspense>
  );
}
