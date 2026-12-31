'use client';

// Shared add-to-bag behaviour for every + button and the PDP CTA:
// ✓ state morphs first, product flies to the bag, and the bag count
// increments on landing. Concept products land in the local bag (no fake
// orders); API products land in the existing server cart.

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { ShopProduct } from '@/lib/catalog';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useBag } from '@/context/BagContext';
import { flyToBag } from './flyToBag';

export function useAddToBag() {
  const router = useRouter();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { addedIds, markAdded, addConcept, showToast } = useBag();

  const addToBag = useCallback(
    (product: ShopProduct, sourceImg: HTMLImageElement | null, quantity = 1) => {
      // Server cart needs an account; don't fly/✓ an add that can't land.
      if (product.source === 'api' && !user) {
        router.push('/login');
        return;
      }
      markAdded(product.id);
      flyToBag(sourceImg, product.ground, () => {
        if (product.source === 'concept') {
          addConcept(product, quantity);
          showToast(`${product.name} added — sample product, nothing charged.`);
        } else {
          addItem(product.id, quantity, { openDrawer: false }).catch(() => {
            showToast('Could not add to bag. Check your connection and try again.');
          });
        }
      });
    },
    [user, router, markAdded, addConcept, addItem, showToast],
  );

  return { addToBag, addedIds };
}

/** Find the flyable product image inside the clicked card/row/PDP scope. */
export function flySourceFromEvent(event: React.MouseEvent): HTMLImageElement | null {
  const scope = (event.currentTarget as HTMLElement).closest('[data-fly-scope]');
  return scope?.querySelector<HTMLImageElement>('img[data-fly-img]') ?? null;
}
