'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { cn, formatPrice, isProductNew } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useLang } from '../context/LanguageContext';

export function ProductCard({ product, index = 0 }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { success, error } = useToast();
  const { t } = useLang();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      addToCart(product, 1, product.sizes?.[0] || null);
      success(`${product.title} added to cart`);
    } catch (err) {
      error('Failed to add to cart');
    }
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    if (isInWishlist(product.id)) {
      success(`${product.title} removed from wishlist`);
    } else {
      success(`${product.title} added to wishlist`);
    }
  };

  const inWishlist = isInWishlist(product.id);

  return (
    <Link href={`/product/${product.id}`}>
      <div
        className={cn(
          'group relative bg-[var(--card)] rounded-xl overflow-hidden border border-[var(--border)] card-hover',
          'animate-fadeIn',
          index > 0 && `stagger-${Math.min(index + 1, 5)}`
        )}
        style={{ animationDelay: `${index * 0.1}s` }}
      >
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-[var(--muted)]">
          {!isLoaded && (
            <div className="absolute inset-0 skeleton" />
          )}
          <img
            src={product.images[0]}
            alt={product.title}
            className={cn(
              'w-full h-full object-cover transition-all duration-500 md:group-hover:scale-110',
              isLoaded ? 'opacity-100' : 'opacity-0'
            )}
            onLoad={() => setIsLoaded(true)}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {isProductNew(product) && (
              <span className="px-3 py-1 text-xs font-semibold bg-[var(--gold)] text-black rounded-full">
                NEW
              </span>
            )}
          </div>

          {/* Wishlist — always visible, Uzum-style */}
          <button
            onClick={handleToggleWishlist}
            aria-label="Wishlist"
            className={cn(
              'absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition-all duration-200',
              'hover:scale-110',
              inWishlist
                ? 'bg-[var(--gold)] text-black'
                : 'bg-white/80 dark:bg-black/70 text-[var(--foreground)]'
            )}
          >
            <Heart className={cn('w-5 h-5', inWishlist && 'fill-current')} />
          </button>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-4">
          <p className="text-xs text-[var(--muted-foreground)] uppercase tracking-wider mb-1">
            {t.nav[product.category] || product.category}
          </p>
          <h3 className="text-sm sm:text-base font-semibold text-[var(--foreground)] mb-2 line-clamp-2 min-h-[2.5em] group-hover:text-[var(--gold)] transition-colors">
            {product.title}
          </h3>

          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-3">
            <p className="text-sm sm:text-lg font-bold text-[var(--gold)]">
              {formatPrice(product.price)}
            </p>
            <div className="flex items-center gap-1 shrink-0">
              <Star className="w-4 h-4 fill-[var(--gold)] text-[var(--gold)]" />
              <span className="text-sm text-[var(--muted-foreground)]">
                {product.rating}
              </span>
            </div>
          </div>

          {/* Add to Cart — permanent, moved below price like Uzum */}
          <button
            onClick={handleAddToCart}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white transition-transform active:scale-95 hover:opacity-90"
            style={{ background: 'var(--gradient)' }}
          >
            <ShoppingBag className="w-4 h-4" />
            {t.products.add_to_cart}
          </button>
        </div>
      </div>
    </Link>
  );
}

// Skeleton loader for ProductCard
export function ProductCardSkeleton() {
  return (
    <div className="bg-[var(--card)] rounded-xl overflow-hidden border border-[var(--border)]">
      <div className="aspect-[3/4] skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-16 skeleton rounded" />
        <div className="h-5 w-full skeleton rounded" />
        <div className="flex justify-between">
          <div className="h-6 w-20 skeleton rounded" />
          <div className="h-5 w-12 skeleton rounded" />
        </div>
        <div className="h-9 w-full skeleton rounded-lg" />
      </div>
    </div>
  );
}
