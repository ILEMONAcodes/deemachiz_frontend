'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Check, Zap } from 'lucide-react';
import { Product } from '@/types/api';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { handleBuyNow } from '@/lib/order';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { user, token } = useAuth();
  const isAuthenticated = !!user || !!token;
  const router = useRouter();

  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  // Safely resolve image URL from various string or object formats
  const getImageSource = (): string | null => {
    const raw = (product as any).image || product.image_url || (product as any).images?.[0];

    let extractedUrl: string | null = null;

    if (typeof raw === 'string') {
      extractedUrl = raw;
    } else if (raw && typeof raw === 'object' && typeof raw.url === 'string') {
      extractedUrl = raw.url;
    }

    if (
      extractedUrl &&
      (extractedUrl.startsWith('http://') ||
        extractedUrl.startsWith('https://') ||
        extractedUrl.startsWith('/'))
    ) {
      return extractedUrl;
    }

    return null;
  };

  const imageSrc = getImageSource();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setIsAdding(true);
    try {
      await addItem(product.id, 1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } catch (err) {
      console.error('Failed to add product to cart:', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNowClick = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setIsBuyingNow(true);
    try {
      await handleBuyNow(product.id, 1);
    } catch (err) {
      setIsBuyingNow(false);
    }
  };

  // Adjust property depending on your model field name (stock or stock_quantity)
  const stockLevel = (product as any).stock_quantity ?? product.stock ?? 0;
  const isOutOfStock = stockLevel <= 0;

  return (
    <div className="group relative bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        {/* Image Container */}
        <div className="relative aspect-square w-full bg-gray-50 overflow-hidden">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={product.title || 'Product Image'}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100 text-sm">
              No Image
            </div>
          )}

          {/* Stock Tag */}
          {isOutOfStock && (
            <span className="absolute top-3 right-3 bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full">
              Out of Stock
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs uppercase font-semibold text-brand-600 tracking-wider mb-1">
            {product.category || 'Bedding'}
          </p>
          <Link href={`/products/${product.id}`} className="focus:outline-none">
            <h3 className="text-base font-bold text-gray-900 group-hover:text-brand-600 transition-colors line-clamp-1">
              {product.title}
            </h3>
          </Link>
          <p className="mt-1 text-xs text-gray-500 line-clamp-2">
            {product.description || 'Luxury quality bedding crafted for comfort.'}
          </p>
        </div>
      </div>

      {/* Footer / Price & Actions */}
      <div className="p-4 pt-0 flex flex-col gap-3 border-t border-gray-50 mt-2">
        <div className="pt-2 flex items-center justify-between">
          <p className="text-lg font-black text-brand-900">
            {formatCurrency(product.price)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {/* Buy Now Button */}
          <button
            onClick={handleBuyNowClick}
            disabled={isBuyingNow || isOutOfStock}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-semibold transition-all ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm'
            }`}
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            {isBuyingNow ? 'Processing...' : 'Buy Now'}
          </button>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={isAdding || isOutOfStock}
            className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-medium transition-all ${
              justAdded
                ? 'bg-green-600 text-white'
                : isOutOfStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                {isAdding ? '...' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}