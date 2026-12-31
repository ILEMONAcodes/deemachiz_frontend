'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, Check, Feather, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { fetchProduct, formatNGN, type ClubProduct } from '@/lib/catalog';
import { apiClient } from '@/lib/api-client';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import BeddingArt, { Sunburst, Stars } from '@/components/club/BeddingArt';
import SlidingPill from '@/components/club/SlidingPill';
import PillowToy from '@/components/club/PillowToy';
import ShippingModal from '@/components/ShippingModal';

// Concept size variants — backend has no variant fields yet (audit §6).
// TODO(backend): size/colour variants + per-size pricing before launch.
const SIZES = ['Single', 'Double', 'Queen', 'King'];

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params?.id);
  const { addItem } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<ClubProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState('Queen');
  const [quantity, setQuantity] = useState(1);
  const [toyOpen, setToyOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [adding, setAdding] = useState(false);
  const [shipOpen, setShipOpen] = useState(false);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchProduct(id).then((p) => {
      if (!alive) return;
      setProduct(p);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2" aria-label="Loading product">
        <div className="aspect-[4/3] animate-pulse rounded-club-lg bg-surface" />
        <div className="space-y-4">
          <div className="h-14 animate-pulse rounded-club bg-surface" />
          <div className="h-40 animate-pulse rounded-club bg-surface" />
          <div className="h-14 animate-pulse rounded-full bg-surface" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-extrabold text-cream">This bed is empty.</h1>
        <p className="mt-3 font-semibold text-cream-dim">We could not find that product.</p>
        <button
          onClick={() => router.push('/')}
          className="mt-6 min-h-[52px] rounded-full bg-butter px-7 font-display text-lg font-bold text-ink-900 active:scale-[0.97]"
        >
          Back to the club
        </button>
      </div>
    );
  }

  const total = product.price * quantity;

  const handleAdd = async () => {
    if (product.source === 'concept') {
      // Concept product: no fake order. Local confirmation only.
      setToast(`Concept bag: ${quantity} × ${product.name} (${size}) — sample product, nothing charged.`);
      return;
    }
    setAdding(true);
    try {
      await addItem(product.id, quantity); // existing server cart; opens drawer
      if (!user) setToast('Sign in to keep your bag.');
    } catch {
      setToast('Could not add to bag. Check your connection and try again.');
    } finally {
      setAdding(false);
    }
  };

  const handleDirectOrder = async (shipping: {
    first_name: string; last_name: string; email: string; phone: string;
    state: string; city: string; address: string;
  }) => {
    setOrdering(true);
    try {
      const data = await apiClient<{ payment_url?: string }>('/orders/checkout-direct', {
        method: 'POST',
        body: { product_id: product.id, quantity, ...shipping },
      });
      if (data.payment_url) window.location.href = data.payment_url;
      else throw new Error('No payment URL');
    } catch {
      setOrdering(false);
      setToast('Direct order failed. Try the bag checkout instead.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      <button
        onClick={() => router.back()}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-surface px-5 font-display font-bold text-cream transition-transform duration-150 ease-club active:scale-[0.97]"
      >
        <ArrowLeft size={19} aria-hidden /> Back
      </button>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
        {/* Stage */}
        <div className="relative overflow-hidden rounded-club-lg border border-line/70 bg-ink-800">
          <Sunburst className="absolute inset-0 m-auto aspect-square w-[88%] animate-spin-slow" opacity={0.18} />
          <Stars className="absolute inset-0 h-full w-full" />
          <button
            onClick={() => setToyOpen(true)}
            aria-label={`Play with the ${product.name} — drag and throw it`}
            className="relative block aspect-[4/3] w-full"
          >
            {product.imageUrl ? (
              <Image src={product.imageUrl} alt={product.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
            ) : (
              <span
                className="absolute inset-0 m-auto w-[88%] animate-bob"
                style={{ viewTransitionName: `product-art-${product.id}` } as React.CSSProperties}
              >
                <BeddingArt product={product} className="w-full drop-shadow-[0_32px_40px_rgba(0,0,0,0.55)]" />
              </span>
            )}
          </button>
          <span className="absolute bottom-5 left-5 -rotate-3 rounded-full bg-butter px-4 py-2 font-display font-extrabold text-ink-900 shadow-lg">
            Tap it. Throw it.
          </span>
          {product.source === 'concept' && (
            <span className="absolute right-5 top-5 rounded-full bg-ink-950/85 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-cream-dim">
              Concept product
            </span>
          )}
        </div>

        {/* Details */}
        <div className="animate-rise-in">
          <p className="text-sm font-black uppercase tracking-[0.16em] text-cream-faint">{product.category}</p>
          <h1 className="mt-2 font-display text-5xl font-extrabold leading-[1.02] text-cream sm:text-6xl">
            {product.name}
          </h1>
          <p className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-4xl font-extrabold tabular-nums text-cream">{formatNGN(product.price)}</span>
            {product.source === 'concept' && (
              <span className="rounded-full bg-surface px-3 py-1 text-xs font-black uppercase tracking-wide text-cream-faint">
                sample price
              </span>
            )}
          </p>
          {product.description && (
            <p className="mt-4 max-w-lg text-lg font-semibold leading-relaxed text-cream-dim">{product.description}</p>
          )}

          {/* Softness — the hidden-gem trigger */}
          <button
            onClick={() => setToyOpen(true)}
            aria-label={`Softness ${product.softness.toFixed(1)} out of 10. Tap to play with the pillow.`}
            className="mt-7 flex w-full items-center justify-between rounded-club border-2 border-butter/60 bg-surface px-6 py-5 text-left transition-transform duration-150 ease-club active:scale-[0.99]"
          >
            <span>
              <span className="block font-display text-lg font-bold text-cream-dim">Softness score</span>
              <span className="block font-display text-5xl font-extrabold tabular-nums text-butter">
                {product.softness.toFixed(1)}
                <span className="text-2xl text-cream-faint"> / 10</span>
              </span>
            </span>
            <span className="flex items-center gap-2 rounded-full bg-butter px-4 py-2.5 font-display font-extrabold text-ink-900">
              <Feather size={19} aria-hidden /> Play
            </span>
          </button>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-surface" aria-hidden="true">
            <div className="h-full rounded-full bg-butter" style={{ width: `${product.softness * 10}%` }} />
          </div>

          <div className="mt-8">
            <p className="mb-3 font-display text-lg font-bold text-cream">
              Size <span className="text-sm font-bold text-cream-faint">(concept variants — final sizes TBC)</span>
            </p>
            <SlidingPill options={SIZES} value={size} onChange={setSize} label="Choose a size" size="lg" />
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-1 rounded-full border border-line bg-surface p-1.5" aria-label="Quantity">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-cream active:scale-[0.95]"
              >
                <Minus size={19} aria-hidden />
              </button>
              <span className="min-w-8 text-center font-display text-xl font-extrabold tabular-nums text-cream" aria-live="polite">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => Math.min(9, q + 1))}
                aria-label="Increase quantity"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-cream active:scale-[0.95]"
              >
                <Plus size={19} aria-hidden />
              </button>
            </div>
            <p className="font-bold text-cream-faint">Physics note: softer squishes deeper in the toy. Try it.</p>
          </div>

          <button
            onClick={handleAdd}
            disabled={adding}
            className="mt-7 min-h-[60px] w-full rounded-full bg-butter px-7 font-display text-xl font-extrabold text-ink-900 transition-transform duration-150 ease-club active:scale-[0.98] disabled:opacity-60"
          >
            {adding ? 'Adding…' : `Add ${size} to bag — ${formatNGN(total)}`}
          </button>

          {product.source === 'api' && (
            <button
              onClick={() => setShipOpen(true)}
              className="mt-3 min-h-[54px] w-full rounded-full border-2 border-line bg-surface px-7 font-display text-lg font-bold text-cream transition-transform duration-150 ease-club active:scale-[0.98]"
            >
              Order now
            </button>
          )}

          <div className="mt-7 grid grid-cols-2 gap-3 font-bold text-cream-dim">
            <p className="flex items-center gap-2 rounded-club bg-surface px-4 py-3">
              <Truck size={20} className="shrink-0 text-butter" aria-hidden /> Delivery details at checkout
            </p>
            <p className="flex items-center gap-2 rounded-club bg-surface px-4 py-3">
              <ShieldCheck size={20} className="shrink-0 text-butter" aria-hidden /> Secure Paystack checkout
            </p>
          </div>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-28 left-1/2 z-[70] flex w-[min(92vw,480px)] -translate-x-1/2 items-center gap-3 rounded-club bg-cream px-5 py-4 font-bold text-ink-900 shadow-2xl animate-rise-in"
        >
          <Check size={22} className="shrink-0" aria-hidden />
          {toast}
        </div>
      )}

      <PillowToy open={toyOpen} onClose={() => setToyOpen(false)} product={product} />
      <ShippingModal
        isOpen={shipOpen}
        onClose={() => setShipOpen(false)}
        onSubmit={handleDirectOrder}
        loading={ordering}
        totalAmount={total}
      />
    </div>
  );
}
