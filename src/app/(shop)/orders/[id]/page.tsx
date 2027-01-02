'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/context/AuthContext';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Loader2, 
  ShoppingBag, 
  Truck, 
  MapPin, 
  ArrowLeft 
} from 'lucide-react';

interface OrderItem {
  id: number;
  product: {
    id: number;
    title: string;
    price: number;
    image_url?: string;
  };
  quantity: number;
  unit_price: number;
}

interface OrderDetail {
  id: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'FAILED';
  total_amount: number;
  created_at: string;
  shipping_address?: {
    full_name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
  };
  items: OrderItem[];
}

export default function OrderConfirmationPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = params?.id as string;
  const reference = searchParams.get('reference') || searchParams.get('trxref');

  const { user } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // 1. Optional payment verification call if Paystack redirects back with a reference
  const verifyPayment = useCallback(async (ref: string) => {
    setIsVerifying(true);
    try {
      await apiClient(`/orders/verify-payment`, {
        method: 'POST',
        body: { reference: ref, order_id: orderId },
      });
    } catch (err) {
      console.error('Payment verification warning:', err);
    } finally {
      setIsVerifying(false);
    }
  }, [orderId]);

  // 2. Fetch Order Details from API
  const fetchOrderDetails = useCallback(async () => {
    if (!orderId) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (reference) {
        await verifyPayment(reference);
      }
      const data = await apiClient<OrderDetail>(`/orders/${orderId}`);
      setOrder(data);
    } catch (err) {
      console.error('Failed to load order details:', err);
      setErrorMessage('Failed to load order details. Please verify your order ID.');
    } finally {
      setIsLoading(false);
    }
  }, [orderId, reference, verifyPayment]);

  useEffect(() => {
    if (user) {
      fetchOrderDetails();
    }
  }, [user, fetchOrderDetails]);

  if (!user) {
    return (
      <div className="mx-auto w-full py-8 lg:max-w-[900px] lg:py-12">
        <div className="flex flex-col items-center justify-center rounded-[24px] bg-white px-6 py-16 text-center ring-1 ring-ink/5">
          <ShoppingBag className="mb-4 h-16 w-16 text-neutral-300" />
          <h2 className="text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">Sign in to view order</h2>
          <p className="mt-2 max-w-md text-sm text-neutral-500">
            Please log in to your account to view your order receipt and status.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
          >
            Log in
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading || isVerifying) {
    return (
      <div className="flex w-full flex-col items-center justify-center py-20 text-brand-500">
        <Loader2 className="mb-3 h-10 w-10 animate-spin" />
        <p className="text-sm font-medium text-neutral-500">
          {isVerifying ? 'Verifying payment with Paystack...' : 'Retrieving order receipt...'}
        </p>
      </div>
    );
  }

  if (errorMessage || !order) {
    return (
      <div className="mx-auto w-full py-8 lg:max-w-[900px] lg:py-12">
        <div className="flex flex-col items-center justify-center rounded-[24px] bg-white px-6 py-16 text-center ring-1 ring-ink/5">
          <XCircle className="mb-4 h-16 w-16 text-brand-500" />
          <h2 className="text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">Order not found</h2>
          <p className="mt-2 max-w-md text-sm text-neutral-500">
            We couldn't retrieve the details for order #{orderId}.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to catalog
          </Link>
        </div>
      </div>
    );
  }

  const isPaid = order.status === 'PAID';
  const isPending = order.status === 'PENDING';

  return (
    <main className="mx-auto w-full py-8 lg:max-w-[900px] lg:py-12">
        {/* Header Status Banner */}
        <div className="mb-10 text-center">
          {isPaid ? (
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </div>
          ) : isPending ? (
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Clock className="h-10 w-10" />
            </div>
          ) : (
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-500">
              <XCircle className="h-10 w-10" />
            </div>
          )}

          <h1 className="text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">
            {isPaid ? 'Thank you for your order!' : isPending ? 'Order received' : 'Payment unsuccessful'}
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Order reference: <span className="font-semibold text-ink">#{order.id}</span>
          </p>
        </div>

        {/* Order Details Card */}
        <div className="mb-8 overflow-hidden rounded-[24px] bg-white ring-1 ring-ink/5">
          
          {/* Card Header Bar */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/5 bg-pale px-6 py-5">
            <div>
              <p className="text-[13px] font-medium text-neutral-500">Date placed</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">
                {new Date(order.created_at).toLocaleDateString('en-NG', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>

            <div>
              <p className="text-[13px] font-medium text-neutral-500">Payment status</p>
              <span
                className={`mt-1 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                  isPaid
                    ? 'bg-emerald-50 text-emerald-700'
                    : isPending
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-brand-50 text-brand-700'
                }`}
              >
                {order.status}
              </span>
            </div>

            <div>
              <p className="text-[13px] font-medium text-neutral-500">Total amount</p>
              <p className="mt-0.5 text-base font-bold text-ink tabular-nums">
                {formatCurrency(order.total_amount)}
              </p>
            </div>
          </div>

          {/* Items Summary */}
          <div className="divide-y divide-ink/5 p-6">
            <h3 className="mb-2 text-base font-bold text-ink">
              Ordered items
            </h3>
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-2xl bg-pale">
                    {item.product.image_url ? (
                      <Image
                        src={item.product.image_url}
                        alt={item.product.title}
                        fill
                        sizes="56px"
                        className="object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
                        No img
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{item.product.title}</p>
                    <p className="mt-0.5 text-sm text-neutral-500 tabular-nums">
                      {formatCurrency(item.unit_price)} × {item.quantity}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-sm font-bold text-ink tabular-nums">
                  {formatCurrency(item.unit_price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Shipping Address Section */}
          {order.shipping_address && (
            <div className="grid grid-cols-1 gap-6 border-t border-ink/5 bg-page p-6 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Truck className="h-4 w-4 text-brand-500" />
                  Recipient
                </h4>
                <p className="text-[15px] font-semibold text-ink">{order.shipping_address.full_name}</p>
                <p className="mt-0.5 text-sm text-neutral-500">{order.shipping_address.phone}</p>
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <MapPin className="h-4 w-4 text-brand-500" />
                  Delivery destination
                </h4>
                <p className="text-sm text-neutral-500">
                  {order.shipping_address.address}, {order.shipping_address.city}, {order.shipping_address.state}
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Action Controls */}
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/products"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-600 sm:w-auto"
          >
            Continue shopping
          </Link>
        </div>

    </main>
  );
}
