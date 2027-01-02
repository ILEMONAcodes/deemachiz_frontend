'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  ArrowLeft, 
  Loader2, 
  ShieldCheck 
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const { cart, isLoading, setItemQuantity, removeItem } = useCart();
  const { user } = useAuth();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (!user) {
    return (
      <div className="w-full py-8 lg:py-12">
        <div className="flex flex-col items-center justify-center rounded-[24px] bg-white px-6 py-16 text-center ring-1 ring-ink/5">
          <ShoppingBag className="mb-4 h-16 w-16 text-neutral-300" />
          <h2 className="text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">Please sign in</h2>
          <p className="mt-2 max-w-md text-sm text-neutral-500">
            You need to be logged in to view your shopping cart and manage your items.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
          >
            Log in to continue
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex w-full flex-col items-center justify-center py-20 text-brand-500">
        <Loader2 className="mb-3 h-10 w-10 animate-spin" />
        <p className="text-sm font-medium text-neutral-500">Loading your cart...</p>
      </div>
    );
  }

  const items = cart || [];
  const isEmpty = items.length === 0;

  // Calculate subtotal safely with explicit types
  const subtotal = items.reduce((sum: number, item: any) => {
    const price = item.product?.price || item.price || 0;
    const qty = item.quantity || 0;
    return sum + (price * qty);
  }, 0);

  return (
    <div className="w-full py-8 lg:py-12">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between gap-4 border-b border-ink/5 pb-6">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">
            Shopping cart
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {isEmpty
              ? 'Your cart is currently empty'
              : `You have ${items.length} ${items.length === 1 ? 'item' : 'items'} in your cart`}
          </p>
        </div>
        <Link
          href="/products"
          className="hidden items-center gap-1.5 text-sm font-semibold text-ink transition-colors hover:text-brand-500 sm:inline-flex"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue shopping
        </Link>
      </div>

      {isEmpty ? (
        /* Empty Cart State */
        <div className="flex flex-col items-center justify-center rounded-[24px] bg-white px-6 py-16 text-center ring-1 ring-ink/5">
          <ShoppingBag className="mb-4 h-16 w-16 text-neutral-300" />
          <h3 className="text-xl font-bold text-ink">Your cart is empty</h3>
          <p className="mt-1 max-w-sm text-sm text-neutral-500">
            Looks like you haven't added any luxury bedding to your cart yet.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
          >
            Explore products
          </Link>
        </div>
      ) : (
        /* Cart Grid */
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          
          {/* Item List */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item: any) => {
              const product = item.product || item;
              const imageUrl = product.image_url || item.image_url;
              const title = product.title || item.title || item.name;
              const price = product.price || item.price || 0;
              const stock = product.stock || 99;

              return (
                <div
                  key={item.id}
                  className="flex flex-col items-start justify-between gap-4 rounded-[20px] bg-white p-4 ring-1 ring-ink/5 sm:flex-row sm:items-center lg:p-5"
                >
                  {/* Thumbnail & Title */}
                  <div className="flex w-full min-w-0 items-center gap-4 sm:w-auto">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-pale">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={title}
                          fill
                          sizes="80px"
                          className="object-cover object-center"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-pale text-xs text-neutral-400">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${product.id || item.product_id}`}
                        className="block truncate text-base font-semibold text-ink transition-colors hover:text-brand-500"
                      >
                        {title}
                      </Link>
                      <p className="mt-0.5 text-sm text-neutral-500 tabular-nums">
                        {formatCurrency(price)} each
                      </p>
                    </div>
                  </div>

                  {/* Quantity & Actions */}
                  <div className="flex w-full items-center justify-between gap-4 border-t border-ink/5 pt-3 sm:w-auto sm:justify-end sm:gap-6 sm:border-0 sm:pt-0">
                    <div className="inline-flex items-center rounded-full bg-pale p-1">
                      <button
                        onClick={() => setItemQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="grid h-8 w-8 place-items-center rounded-full text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[2rem] px-2 text-center text-sm font-semibold text-ink tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => setItemQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= stock}
                        className="grid h-8 w-8 place-items-center rounded-full text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-[15px] font-bold text-ink tabular-nums">
                        {formatCurrency(price * item.quantity)}
                      </p>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="rounded-full p-2 text-neutral-400 transition-colors hover:bg-brand-50 hover:text-brand-500"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary Sidebar */}
          <div className="space-y-6 rounded-[24px] bg-white p-6 ring-1 ring-ink/5 lg:sticky lg:top-28 lg:col-span-4">
            <h2 className="text-lg font-bold text-ink">Order summary</h2>

            <div className="space-y-3 border-b border-ink/5 pb-4 text-sm text-neutral-500">
              <div className="flex items-center justify-between gap-4">
                <span>Subtotal</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span>Estimated shipping</span>
                <span className="rounded-full bg-pale px-2.5 py-1 text-xs font-semibold text-ink">
                  Calculated at checkout
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-ink">
              <span className="text-base font-semibold">Total</span>
              <span className="text-xl font-bold tabular-nums">
                {formatCurrency(subtotal)}
              </span>
            </div>

            <button
              onClick={() => router.push('/checkout')}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-600 active:scale-[0.99]"
            >
              Proceed to checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center gap-2 pt-1 text-[13px] text-neutral-500">
              <ShieldCheck className="h-4 w-4 text-brand-500" />
              <span>Secured Paystack payment gateway</span>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
