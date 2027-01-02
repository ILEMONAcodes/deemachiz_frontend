'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/lib/api-client';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart, itemCount } = useCart();
  const { user } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    country: 'Nigeria',
    state: '',
    city: '',
    address: '',
    deliveryNote: '',
  });

  // Protect route & auto-fill customer details
  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/checkout');
      return;
    }

    const nameParts = (user.name || '').split(' ');
    setFormData((prev) => ({
      ...prev,
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' ') || '',
      email: user.email || '',
      phoneNumber: user.phone || user.phone_number || '',
    }));
  }, [user, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      // Format payload for backend integration
      const orderPayload = {
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
        shipping_address: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phoneNumber,
          country: formData.country,
          state: formData.state,
          city: formData.city,
          address: formData.address,
          delivery_note: formData.deliveryNote,
        },
        total_amount: subtotal,
      };

      // Send order request to backend endpoint
      await apiClient('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });

      // Clear local state cart & redirect customer to their orders page
      clearCart();
      router.push('/orders?success=true');
    } catch (err: any) {
      console.error('Failed to submit order:', err);
      setErrorMessage(err.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  const inputClassName =
    'h-12 w-full rounded-2xl border border-ink/10 bg-page px-4 text-[15px] text-ink outline-none transition placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20';
  const labelClassName = 'mb-1.5 block text-sm font-semibold text-ink';

  return (
    <div className="mx-auto w-full py-8 lg:max-w-[1100px] lg:py-12">
      <div className="mb-8 flex items-center gap-2 text-sm text-neutral-500">
        <span>Cart</span> &gt; <span className="font-semibold text-ink">Secure checkout</span>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Checkout Form */}
        <form onSubmit={handleSubmitOrder} className="space-y-5 rounded-[24px] bg-white p-6 ring-1 ring-ink/5 lg:col-span-2 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/5 pb-4">
            <h2 className="text-lg font-bold text-ink">Billing &amp; shipping details</h2>
            <div className="flex items-center gap-1.5 rounded-full bg-pale px-3 py-1.5 text-xs font-semibold text-ink">
              <Lock className="h-3.5 w-3.5" /> Secure checkout
            </div>
          </div>

          {errorMessage && (
            <div className="rounded-2xl bg-brand-50 p-4 text-sm font-medium text-brand-700">
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>First name</label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} required className={inputClassName} />
            </div>
            <div>
              <label className={labelClassName}>Last name</label>
              <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} required className={inputClassName} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Email address</label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} required className={inputClassName} />
            </div>
            <div>
              <label className={labelClassName}>Phone number</label>
              <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} required className={inputClassName} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>State</label>
              <input type="text" name="state" value={formData.state} onChange={handleInputChange} required placeholder="e.g. Lagos" className={inputClassName} />
            </div>
            <div>
              <label className={labelClassName}>City</label>
              <input type="text" name="city" value={formData.city} onChange={handleInputChange} required placeholder="e.g. Ikeja" className={inputClassName} />
            </div>
          </div>

          <div>
            <label className={labelClassName}>Delivery address</label>
            <input type="text" name="address" value={formData.address} onChange={handleInputChange} required placeholder="Street address or apartment number" className={inputClassName} />
          </div>

          <div>
            <label className={labelClassName}>Delivery note (optional)</label>
            <textarea name="deliveryNote" rows={2} value={formData.deliveryNote} onChange={handleInputChange} placeholder="Gate code or instructions" className="w-full rounded-2xl border border-ink/10 bg-page px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20" />
          </div>

          <button type="submit" disabled={isSubmitting || cart.length === 0} className="flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-brand-500 text-base font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50">
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Place order securely'}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <div className="h-fit space-y-5 rounded-[24px] bg-white p-6 ring-1 ring-ink/5 lg:sticky lg:top-28">
          <h3 className="text-base font-bold text-ink">Order summary ({itemCount})</h3>
          <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 text-sm">
                <span className="min-w-0 truncate text-neutral-600">{item.title || item.name} × {item.quantity}</span>
                <span className="shrink-0 font-semibold text-ink tabular-nums">₦{(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-ink/5 pt-4">
            <div className="flex items-center justify-between text-sm text-neutral-500">
              <span>Shipping</span>
              <span className="font-semibold text-ink">FREE</span>
            </div>
            <div className="flex items-center justify-between pt-2 text-base font-bold text-ink">
              <span>Total</span>
              <span className="text-xl font-bold tabular-nums">₦{subtotal.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
