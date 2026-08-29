'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, LayoutGrid, Search, Heart, ShoppingBag, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLang } from '../context/LanguageContext';

export function BottomNav() {
  const pathname = usePathname();
  const { getCartCount } = useCart();
  const { unseenCount: wishlistCount } = useWishlist();
  const { t } = useLang();

  const cartCount = getCartCount();

  const items = [
    { key: 'home', name: t.nav.home, href: '/', icon: Home, match: (p) => p === '/' },
    { key: 'catalog', name: t.nav.products, href: '/products', icon: LayoutGrid, match: (p) => p.startsWith('/products') || p.startsWith('/product/') },
    { key: 'search', name: t.nav.search, href: '/search', icon: Search, match: (p) => p.startsWith('/search') },
    { key: 'wishlist', name: t.nav.wishlist, href: '/wishlist', icon: Heart, match: (p) => p.startsWith('/wishlist'), badge: wishlistCount },
    { key: 'cart', name: t.nav.cart, href: '/cart', icon: ShoppingBag, match: (p) => p.startsWith('/cart'), badge: cartCount },
    { key: 'profile', name: t.nav.profile, href: '/profile', icon: User, match: (p) => p.startsWith('/profile') },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--background)]/95 backdrop-blur-md border-t border-[var(--border)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Основная мобильная навигация"
    >
      <ul className="flex items-stretch justify-between px-1">
        {items.map((item) => {
          const isActive = item.match(pathname);
          const Icon = item.icon;
          return (
            <li key={item.key} className="flex-1">
              <Link
                href={item.href}
                className="relative flex flex-col items-center justify-center gap-1 py-2.5 min-h-[56px]"
              >
                <span className="relative">
                  <Icon
                    className={cn(
                      'w-5 h-5 transition-colors',
                      isActive ? 'text-[var(--gold)]' : 'text-[var(--muted-foreground)]'
                    )}
                    strokeWidth={isActive ? 2.4 : 2}
                  />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-[var(--gold)] text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    'text-[10px] leading-none font-medium transition-colors',
                    isActive ? 'text-[var(--gold)]' : 'text-[var(--muted-foreground)]'
                  )}
                >
                  {item.name}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-indicator"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full"
                    style={{ background: 'var(--gradient)' }}
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
