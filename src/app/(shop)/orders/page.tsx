'use client';

import React, { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { Loader2, PackageCheck, ShoppingBag } from 'lucide-react';

interface OrderItem {
  id: number;
  product_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  created_at: string;
  status: string;
  total_amount: number;
  items: OrderItem[];
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const data = await apiClient<Order[]>('/orders/my-orders');
        setOrders(data);
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full space-y-6 py-8 lg:max-w-[900px] lg:py-12">
      <h1 className="text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">My orders</h1>

      {orders.length === 0 ? (
        <div className="space-y-4 rounded-[24px] bg-white px-6 py-16 text-center ring-1 ring-ink/5">
          <ShoppingBag className="mx-auto h-14 w-14 text-neutral-300" />
          <p className="text-sm text-neutral-500">You haven&apos;t placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="space-y-4 rounded-[24px] bg-white p-6 ring-1 ring-ink/5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/5 pb-4 text-sm">
                <div>
                  <span className="text-neutral-500">Order ID: </span>
                  <span className="font-semibold text-ink">#{order.id}</span>
                </div>
                <div>
                  <span className="text-neutral-500">Date: </span>
                  <span className="font-medium text-ink">{new Date(order.created_at).toLocaleDateString()}</span>
                </div>
                <span className="rounded-full bg-pale px-3 py-1 text-xs font-semibold text-ink">
                  {order.status || 'Processing'}
                </span>
              </div>

              <div className="space-y-2">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-4 text-sm">
                    <span className="min-w-0 text-neutral-600">{item.product_name} (×{item.quantity})</span>
                    <span className="shrink-0 font-semibold text-ink tabular-nums">₦{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-ink/5 pt-4 text-base font-bold text-ink">
                <span>Total amount:</span>
                <span className="tabular-nums">₦{order.total_amount.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
