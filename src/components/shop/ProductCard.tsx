'use client';

// Rail/grid product card: flat colour ground, photoreal cutout centred at
// ~75%, white + circle top-right, name semibold + grey price below.

import Link from 'next/link';
import { formatNGN, type ShopProduct } from '@/lib/catalog';
import AddButton from './AddButton';

export default function ProductCard({
  product,
  className = '',
}: {
  product: ShopProduct;
  className?: string;
}) {
  return (
    <article data-fly-scope className={`group relative lg:transition-transform lg:duration-300 lg:hover:-translate-y-1 ${className}`}>
      <Link href={`/products/${product.id}`} className="block" aria-label={`View ${product.name}`}>
        <span
          className="relative block aspect-[4/5] overflow-hidden rounded-[20px] transition-shadow duration-300 lg:group-hover:shadow-xl"
          style={{ backgroundColor: product.ground }}
        >
          {/* Plain img: transparent cutout, and the fly-to-bag clone source. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-fly-img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 m-auto max-h-[78%] w-[78%] object-contain drop-shadow-[0_16px_18px_rgba(17,20,24,0.22)] transition-transform duration-300 lg:group-hover:scale-[1.04]"
          />
        </span>
        <span className="mt-2.5 block truncate text-[15px] font-semibold leading-snug text-ink">
          {product.name}
        </span>
        <span className="mt-0.5 block text-sm tabular-nums text-neutral-500">
          {formatNGN(product.price)}
        </span>
      </Link>
      <AddButton product={product} className="absolute right-2.5 top-2.5" />
    </article>
  );
}
