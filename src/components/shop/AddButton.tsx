'use client';

// The only card chrome (ANATOMY.md §2): white + circle Ø36 inset 10 from
// the card's top-right; on add it morphs to a black circle with white ✓
// and stays that way. Triggers the fly-to-bag funnel.

import { Check, Plus } from 'lucide-react';
import type { ShopProduct } from '@/lib/catalog';
import { flySourceFromEvent, useAddToBag } from './useAddToBag';

export default function AddButton({
  product,
  className = '',
}: {
  product: ShopProduct;
  className?: string;
}) {
  const { addToBag, addedIds } = useAddToBag();
  const added = addedIds.has(product.id);

  return (
    <button
      type="button"
      aria-label={added ? `${product.name} added to bag. Add another` : `Add ${product.name} to bag`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        addToBag(product, flySourceFromEvent(event));
      }}
      className={`z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm ring-1 ring-black/5 transition duration-200 hover:scale-105 hover:shadow-md active:scale-95 ${
        added ? 'bg-ink text-white' : 'bg-white text-ink'
      } ${className}`}
    >
      {added ? <Check size={18} strokeWidth={3} aria-hidden /> : <Plus size={19} strokeWidth={2.5} aria-hidden />}
    </button>
  );
}
