'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Trash2, ShoppingBag, Heart } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../lib/utils';
import { useLang } from '../../context/LanguageContext';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, markWishlistSeen } = useWishlist();
  const { addToCart } = useCart();
  const { success, error } = useToast();
  const { lang } = useLang();

  useEffect(() => {
    markWishlistSeen();
  }, [markWishlistSeen]);

  const tx = {
    ru: {
      title: 'Избранное',
      empty: 'Список избранного пуст',
      empty_desc: 'Сохраняй понравившиеся товары чтобы купить позже',
      start: 'Перейти в каталог',
      saved: 'сохранено',
      move: 'В корзину',
      moved: 'перемещён в корзину',
      removed: 'удалён из избранного',
      failed_move: 'Не удалось добавить в корзину',
    },
    uz: {
      title: 'Sevimlilar',
      empty: 'Sevimlilar ro\'yxati bo\'sh',
      empty_desc: 'Keyinroq sotib olish uchun yoqtirgan mahsulotlarni saqlang',
      start: 'Katalogga o\'tish',
      saved: 'saqlangan',
      move: 'Savatga',
      moved: 'savatga o\'tkazildi',
      removed: 'sevimlilardan o\'chirildi',
      failed_move: 'Savatga qo\'shib bo\'lmadi',
    },
    en: {
      title: 'Wishlist',
      empty: 'Your wishlist is empty',
      empty_desc: 'Save your favorite items to purchase later',
      start: 'Start Shopping',
      saved: 'saved',
      move: 'Move to Cart',
      moved: 'moved to cart',
      removed: 'removed from wishlist',
      failed_move: 'Failed to add to cart',
    },
  };

  const t = tx[lang] || tx.ru;

  const handleMoveToCart = (product) => {
    try {
      addToCart(product, 1, product.sizes?.[0] || null);
      removeFromWishlist(product.id);
      success(`${product.title} ${t.moved}`);
    } catch (err) {
      error(t.failed_move);
    }
  };

  const handleRemove = (productId, title) => {
    removeFromWishlist(productId);
    success(`${title} ${t.removed}`);
  };

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--background)] pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[var(--muted)] flex items-center justify-center">
              <Heart className="w-12 h-12 text-[var(--muted-foreground)]" />
            </div>
            <h1 className="text-2xl font-bold mb-4">{t.empty}</h1>
            <p className="text-[var(--muted-foreground)] mb-8">{t.empty_desc}</p>
            <Link href="/products"><Button>{t.start}</Button></Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-4xl font-bold mb-4">{t.title}</h1>
          <p className="text-[var(--muted-foreground)]">{wishlist.length} {t.saved}</p>
        </motion.div>

        <div className="space-y-4">
          {wishlist.map((product, index) => (
            <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex flex-col md:flex-row gap-6 p-6 bg-[var(--card)] rounded-2xl border border-[#1E2A3A] hover:border-[#4F46E5]/30 transition-colors">
              <Link href={`/product/${product.id}`}>
                <div className="w-full md:w-48 h-48 rounded-xl overflow-hidden bg-[var(--muted)] flex-shrink-0">
                  <img src={product.images[0]} alt={product.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform" />
                </div>
              </Link>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-[#4F46E5] uppercase tracking-wider mb-1">{product.category}</p>
                    <Link href={`/product/${product.id}`}>
                      <h3 className="text-xl font-semibold hover:text-[#4F46E5] transition-colors">{product.title}</h3>
                    </Link>
                    {product.sizes?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {product.sizes.map((s) => (
                          <span key={s} className="px-2 py-0.5 text-xs rounded-md border border-[#1E2A3A] text-[var(--muted-foreground)]">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-xl font-bold text-[#4F46E5]">{formatPrice(product.price)}</p>
                </div>

                <div className="flex items-center gap-3 mt-6">
                  <Button onClick={() => handleMoveToCart(product)} className="flex-1">
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    {t.move}
                  </Button>
                  <button onClick={() => handleRemove(product.id, product.title)}
                    className="p-3 rounded-xl border border-[#1E2A3A] hover:border-red-500/50 hover:text-red-500 hover:bg-red-500/10 transition-all text-[var(--muted-foreground)]">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}