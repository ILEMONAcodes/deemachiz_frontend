import { apiClient } from '@/lib/api-client';

interface DirectCheckoutResponse {
  id: number;
  user_id: number;
  total_amount: number;
  status: string;
  payment_url?: string;
  payment_reference?: string;
  [key: string]: any;
}

export async function handleBuyNow(productId: number, quantity: number = 1) {
  try {
    const data = await apiClient<DirectCheckoutResponse>('/orders/checkout-direct', {
      method: 'POST',
      body: {
        product_id: productId,
        quantity: quantity,
      },
    });

    if (data.payment_url) {
      window.location.href = data.payment_url;
    } else {
      throw new Error('Payment URL not received from server.');
    }
  } catch (err) {
    console.error('Buy Now failed:', err);
    throw err;
  }
}