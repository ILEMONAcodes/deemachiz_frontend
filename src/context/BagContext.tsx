'use client';

// Local bag for CONCEPT products (sample catalogue shown until the backend
// is connected). Concept adds never create orders or charges — they live
// here, count toward the nav bag badge alongside the server cart, and are
// listed in the drawer as sample items. Real API products go through the
// existing server cart (CartContext) instead.

import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import type { ShopProduct } from '@/lib/catalog';

export interface ConceptBagItem {
  product: ShopProduct;
  quantity: number;
}

interface BagContextType {
  /** Product ids (concept or API) added this session — drives the + → ✓ state. */
  addedIds: ReadonlySet<number>;
  markAdded: (productId: number) => void;
  conceptItems: ConceptBagItem[];
  conceptCount: number;
  addConcept: (product: ShopProduct, quantity?: number) => void;
  removeConcept: (productId: number) => void;
  toast: string;
  showToast: (message: string) => void;
}

const BagContext = createContext<BagContextType | undefined>(undefined);

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [addedIds, setAddedIds] = useState<ReadonlySet<number>>(new Set());
  const [conceptItems, setConceptItems] = useState<ConceptBagItem[]>([]);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markAdded = useCallback((productId: number) => {
    setAddedIds((prev) => {
      if (prev.has(productId)) return prev;
      const next = new Set(prev);
      next.add(productId);
      return next;
    });
  }, []);

  const addConcept = useCallback((product: ShopProduct, quantity = 1) => {
    setConceptItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const removeConcept = useCallback((productId: number) => {
    setConceptItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3600);
  }, []);

  const conceptCount = conceptItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BagContext.Provider
      value={{
        addedIds,
        markAdded,
        conceptItems,
        conceptCount,
        addConcept,
        removeConcept,
        toast,
        showToast,
      }}
    >
      {children}
    </BagContext.Provider>
  );
}

export function useBag() {
  const context = useContext(BagContext);
  if (!context) {
    throw new Error('useBag must be used within a BagProvider');
  }
  return context;
}
