'use client';

// Product detail, light Hollin system: cutout on its ground-colour card,
// sliding-pill size selector, quantity, red Add to bag with fly-to-bag to
// the nav bag. Order Now (API products) keeps the existing ShippingModal
// direct-checkout path. Concept products add to the local bag only —
// no fake checkout.

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import {
  fetchProduct,
  fetchProducts,
  formatNGN,
  type ShopProduct,
} from '@/lib/catalog';
import { apiClient } from '@/lib/api-client';
import { useAddToBag } from '@/components/shop/useAddToBag';
import ProductCard from '@/components/shop/ProductCard';
import ShippingModal from '@/components/ShippingModal';

// Concept size variants — backend has no variant fields yet (audit §6).
// TODO(backend): size/colour variants + per-size pricing before launch.
const SIZES = ['Single', 'Double', 'Queen', 'King'];

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params?.id);
  const { addToBag } = useAddToBag();
  const imgRef = useRef<HTMLImageElement>(null);

  const [product, setProduct] = useState<ShopProduct | null>(null);
  const [related, setRelated] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState('Queen');
  const [quantity, setQuantity] = useState(1);
  const [shipOpen, setShipOpen] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    let alive = true;
    fetchProduct(id).then((p) => {
      if (!alive) return;
      setProduct(p);
      setLoading(false);
      if (p) {
        fetchProducts().then(({ products }) => {
          if (!alive) return;
          const sameCategory = products.filter(
            (item) => item.id !== p.id && item.category === p.category,
          );
          const rest = products.filter(
            (item) => item.id !== p.id && item.category !== p.category,
          );
          setRelated([...sameCategory, ...rest].slice(0, 4));
        });
      }
    });
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="grid gap-8 pt-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14" aria-label="Loading product">
        <div className="aspect-[4/5] animate-pulse rounded-[24px] bg-pale" />
        <div className="space-y-4">
          <div className="h-12 animate-pulse rounded-2xl bg-pale" />
          <div className="h-36 animate-pulse rounded-2xl bg-pale" />
          <div className="h-14 animate-pulse rounded-full bg-pale" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-md pt-16 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-ink">This bed is empty.</h1>
        <p className="mt-2 text-neutral-500">We could not find that product.</p>
        <button
          onClick={() => router.push('/')}
          className="mt-6 h-[52px] rounded-full bg-brand-500 px-7 font-medium text-white transition hover:bg-brand-600 active:scale-95"
        >
          Back to shop
        </button>
      </div>
    );
  }

  const total = product.price * quantity;
  const sizeIndex = SIZES.indexOf(size);

  const handleDirectOrder = async (shipping: {
    first_name: string; last_name: string; email: string; phone: string;
    state: string; city: string; address: string;
  }) => {
    setOrdering(true);
    setOrderError('');
    try {
      const data = await apiClient<{ payment_url?: string }>('/orders/checkout-direct', {
        method: 'POST',
        body: { product_id: product.id, quantity, ...shipping },
      });
      if (data.payment_url) window.location.href = data.payment_url;
      else throw new Error('No payment URL');
    } catch {
      setOrdering(false);
      setOrderError('Direct order failed. Try the bag checkout instead.');
    }
  };

  return (
    <div className="pt-5">
      <button
        onClick={() => router.back()}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-pale px-5 font-medium text-ink transition hover:bg-pale/70 hover:ring-1 hover:ring-ink/10 active:scale-95"
      >
        <ArrowLeft size={18} aria-hidden /> Back
      </button>

      <div data-fly-scope className="mt-5 grid items-start gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        {/* Product on its ground colour */}
        <div
          className="relative aspect-[4/5] overflow-hidden rounded-[24px] sm:aspect-square lg:sticky lg:top-28 lg:aspect-[4/5] lg:max-h-[720px] lg:rounded-[32px]"
          style={{ backgroundColor: product.ground }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            data-fly-img
            src={product.imageUrl}
            alt={product.name}
            className="absolute inset-0 m-auto max-h-[80%] w-[80%] object-contain drop-shadow-[0_28px_28px_rgba(17,20,24,0.28)]"
          />
          {product.source === 'concept' && (
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink">
              Concept product
            </span>
          )}
        </div>

        {/* Details */}
        <div className="animate-rise-in">
          <p className="text-sm font-medium text-neutral-500">{product.category}</p>
          <h1 className="mt-1 text-4xl font-bold leading-tight tracking-tight text-ink lg:text-5xl">
            {product.name}
          </h1>
          <p className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold tabular-nums text-ink lg:text-4xl">{formatNGN(product.price)}</span>
            {product.source === 'concept' && (
              <span className="rounded-full bg-pale px-3 py-1 text-xs font-semibold text-neutral-600">
                Sample price — concept catalogue
              </span>
            )}
          </p>
          {product.description && (
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-neutral-600">
              {product.description}
            </p>
          )}

          <div className="mt-8">
            <p className="mb-3 font-semibold text-ink">
              Size{' '}
              <span className="text-sm font-normal text-neutral-500">
                (concept variants — final sizes TBC)
              </span>
            </p>
            <div
              role="radiogroup"
              aria-label="Choose a size"
              className="relative grid grid-cols-4 rounded-full bg-pale p-1"
            >
              <span
                aria-hidden
                className="absolute inset-y-1 left-1 rounded-full bg-ink transition-transform duration-300 ease-out"
                style={{
                  width: 'calc((100% - 8px) / 4)',
                  transform: `translateX(${sizeIndex * 100}%)`,
                }}
              />
              {SIZES.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={size === option}
                  onClick={() => setSize(option)}
                  className={`relative z-10 h-11 rounded-full text-[15px] font-medium transition-colors duration-300 ${
                    size === option ? 'text-white' : 'text-ink hover:text-brand-500'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="inline-flex items-center gap-1 rounded-full bg-pale p-1" aria-label="Quantity">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition hover:bg-white active:scale-95"
              >
                <Minus size={18} aria-hidden />
              </button>
              <span className="min-w-8 text-center text-lg font-bold tabular-nums" aria-live="polite">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => Math.min(9, q + 1))}
                aria-label="Increase quantity"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition hover:bg-white active:scale-95"
              >
                <Plus size={18} aria-hidden />
              </button>
            </div>
            <p className="text-sm text-neutral-500">{size} · {quantity} in bag on add</p>
          </div>

          <button
            onClick={() => addToBag(product, imgRef.current, quantity)}
            className="mt-7 h-[58px] w-full rounded-full bg-brand-500 text-[17px] font-semibold text-white transition hover:bg-brand-600 hover:shadow-lg active:scale-[0.98]"
          >
            Add to bag — {formatNGN(total)}
          </button>

          {product.source === 'api' && (
            <button
              onClick={() => setShipOpen(true)}
              className="mt-3 h-[54px] w-full rounded-full bg-ink text-[16px] font-semibold text-white transition hover:bg-ink/90 hover:shadow-lg active:scale-[0.98]"
            >
              Order now
            </button>
          )}
          {orderError && (
            <p role="alert" className="mt-3 text-sm font-medium text-brand-700">
              {orderError}
            </p>
          )}

          <div className="mt-7 grid grid-cols-2 gap-3 text-[15px] font-medium text-ink">
            <p className="flex items-center gap-2.5 rounded-[20px] bg-pale px-4 py-3.5">
              <Truck size={20} className="shrink-0" aria-hidden /> Delivery details at checkout
            </p>
            <p className="flex items-center gap-2.5 rounded-[20px] bg-pale px-4 py-3.5">
              <ShieldCheck size={20} className="shrink-0" aria-hidden /> Secure Paystack checkout
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-label="You may also like" className="mt-12 lg:mt-16">
          <h2 className="mb-3.5 text-xl font-bold tracking-tight text-ink lg:mb-5 lg:text-2xl">You may also like</h2>
          <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} className="w-[46%] shrink-0 snap-start sm:w-[240px] lg:w-auto" />
            ))}
          </div>
        </section>
      )}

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
