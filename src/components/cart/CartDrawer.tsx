'use client';

// Cart drawer: two-step cart -> shipping -> Paystack redirect (existing
// plumbing, unchanged). Concept/sample items from the local bag are listed
// separately and never charged; checkout only runs on the server cart.

import React, { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useBag } from '@/context/BagContext';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { formatNGN } from '@/lib/catalog';
import { ArrowLeft, ArrowRight, Loader2, Trash2, X } from 'lucide-react';

const inputClass =
  'w-full rounded-2xl bg-pale px-4 py-3 text-[15px] text-ink outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-ink/70';
const labelClass = 'mb-1.5 block text-sm font-medium text-neutral-600';

export default function CartDrawer() {
  const { isOpen, closeCart, cart, itemCount, subtotal, removeItem, clearCart, setItemQuantity } = useCart();
  const { conceptItems, conceptCount, removeConcept } = useBag();
  const { user } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Shipping & billing form data
  const [shippingData, setShippingData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: 'Nigeria',
    state: 'Lagos',
    city: '',
    address: '',
    deliveryNote: '',
  });

  // Auto-fill user details from AuthContext when available
  useEffect(() => {
    if (user) {
      const nameParts = (user.name || '').split(' ');
      setShippingData((prev) => ({
        ...prev,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: user.email || '',
        phone: user.phone || user.phone_number || '',
      }));
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setShippingData({ ...shippingData, [e.target.name]: e.target.value });
  };

  const handleProceedToCheckout = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (cart.length === 0) {
      setErrorMessage('Your cart is empty.');
      return;
    }
    setStep('checkout');
    setErrorMessage('');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }

    if (cart.length === 0) {
      setErrorMessage('Cannot complete checkout. Your shopping cart is empty.');
      setStep('cart');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const orderPayload = {
        shipping_address: {
          first_name: shippingData.firstName,
          last_name: shippingData.lastName,
          email: shippingData.email,
          phone: shippingData.phone,
          country: shippingData.country,
          state: shippingData.state,
          city: shippingData.city,
          address: shippingData.address,
          delivery_note: shippingData.deliveryNote,
        },
      };

      const response = (await apiClient('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      })) as { payment_url?: string };

      clearCart();
      closeCart();

      if (response && response.payment_url) {
        window.location.href = response.payment_url;
      } else {
        router.push('/orders');
      }
    } catch (err: any) {
      console.error('Failed to place order:', err);
      setErrorMessage(err.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const totalCount = itemCount + conceptCount;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-sm" onClick={closeCart} />

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="flex w-screen max-w-md lg:max-w-[480px] flex-col bg-page shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-6 pb-2 pt-6">
            <div className="flex items-baseline gap-2 text-[15px]">
              <button
                onClick={() => setStep('cart')}
                className={step === 'cart' ? 'font-bold text-ink' : 'font-medium text-neutral-500'}
              >
                Bag ({totalCount})
              </button>
              {step === 'checkout' && (
                <>
                  <span className="text-neutral-400">›</span>
                  <span className="font-bold text-ink">Checkout</span>
                </>
              )}
            </div>
            <button
              onClick={closeCart}
              aria-label="Close bag"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-pale text-ink transition-transform active:scale-95"
            >
              <X size={19} aria-hidden />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-8 pt-3">
            {errorMessage && (
              <div role="alert" className="mb-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">
                {errorMessage}
              </div>
            )}

            {step === 'cart' && (
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  {cart.length === 0 && conceptItems.length === 0 && (
                    <p className="py-16 text-center text-neutral-500">
                      Your bag is empty. Tap a + to add something soft.
                    </p>
                  )}

                  {/* Concept/sample items — local only, never charged */}
                  {conceptItems.length > 0 && (
                    <div className="mb-6">
                      <p className="mb-3 inline-block rounded-full bg-pale px-3 py-1 text-xs font-semibold text-neutral-600">
                        Concept catalogue — sample items, nothing charged
                      </p>
                      <div className="space-y-4">
                        {conceptItems.map(({ product, quantity }) => (
                          <div key={product.id} className="flex items-center gap-3.5">
                            <span
                              className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl"
                              style={{ backgroundColor: product.ground }}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={product.imageUrl} alt="" className="max-h-[82%] w-[82%] object-contain" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <h4 className="truncate text-[15px] font-semibold text-ink">{product.name}</h4>
                              <p className="text-sm tabular-nums text-neutral-500">
                                {formatNGN(product.price)} · sample · ×{quantity}
                              </p>
                            </div>
                            <button
                              onClick={() => removeConcept(product.id)}
                              aria-label={`Remove ${product.name} from bag`}
                              className="p-2 text-neutral-400 transition-colors hover:text-brand-500"
                            >
                              <Trash2 size={18} aria-hidden />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Server cart items */}
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.id} className="flex items-center gap-3.5">
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate text-[15px] font-semibold text-ink">{item.title || item.name}</h4>
                          <p className="text-sm tabular-nums text-neutral-500">{formatNGN(item.price)}</p>
                          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-pale p-0.5">
                            <button
                              onClick={() => setItemQuantity(item.id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 items-center justify-center rounded-full font-bold text-ink active:scale-95"
                            >
                              −
                            </button>
                            <span className="min-w-6 text-center text-sm font-bold tabular-nums">{item.quantity}</span>
                            <button
                              onClick={() => setItemQuantity(item.id, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 items-center justify-center rounded-full font-bold text-ink active:scale-95"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.title || item.name} from bag`}
                          className="p-2 text-neutral-400 transition-colors hover:text-brand-500"
                        >
                          <Trash2 size={18} aria-hidden />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {cart.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-[16px] font-bold text-ink">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatNGN(subtotal)}</span>
                    </div>
                    <button
                      onClick={handleProceedToCheckout}
                      className="flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-brand-500 text-[16px] font-semibold text-white transition-transform active:scale-[0.98]"
                    >
                      Proceed to checkout <ArrowRight size={18} aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            )}

            {step === 'checkout' && (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-ink">Shipping details</h3>
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="inline-flex items-center gap-1 text-sm font-medium text-brand-500"
                  >
                    <ArrowLeft size={15} aria-hidden /> Back to bag
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ship-first" className={labelClass}>First name</label>
                    <input id="ship-first" type="text" name="firstName" value={shippingData.firstName} onChange={handleInputChange} required className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="ship-last" className={labelClass}>Last name</label>
                    <input id="ship-last" type="text" name="lastName" value={shippingData.lastName} onChange={handleInputChange} required className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="ship-email" className={labelClass}>Email address</label>
                  <input id="ship-email" type="email" name="email" value={shippingData.email} onChange={handleInputChange} required className={inputClass} />
                </div>

                <div>
                  <label htmlFor="ship-phone" className={labelClass}>Phone number</label>
                  <input id="ship-phone" type="tel" name="phone" value={shippingData.phone} onChange={handleInputChange} required className={inputClass} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ship-state" className={labelClass}>State</label>
                    <input id="ship-state" type="text" name="state" value={shippingData.state} onChange={handleInputChange} required className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="ship-city" className={labelClass}>City</label>
                    <input id="ship-city" type="text" name="city" value={shippingData.city} onChange={handleInputChange} required placeholder="e.g. Ikeja" className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="ship-address" className={labelClass}>Delivery address</label>
                  <input id="ship-address" type="text" name="address" value={shippingData.address} onChange={handleInputChange} required placeholder="Street address or apartment" className={inputClass} />
                </div>

                <div className="flex items-center justify-between pt-2 text-[16px] font-bold text-ink">
                  <span>Total</span>
                  <span className="tabular-nums">{formatNGN(subtotal)}</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-brand-500 text-[16px] font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 size={19} className="animate-spin" aria-hidden /> : 'Pay securely via Paystack'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
