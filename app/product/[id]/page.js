'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ShoppingBag, Heart, ArrowLeft, Minus, Plus, X, ZoomIn } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useCart } from '../../../context/CartContext';
import { useWishlist } from '../../../context/WishlistContext';
import { useToast } from '../../../context/ToastContext';
import { fetchProductById, addReview } from '../../../lib/api';
import { formatPrice } from '../../../lib/utils';
import { ReviewForm } from '../../../components/ReviewForm';

export default function ProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { success, error } = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [zoomedImage, setZoomedImage] = useState(null);
  const [selectedSizes, setSelectedSizes] = useState({});

  const toggleSize = (size) => {
    setSelectedSizes(prev => ({ ...prev, [size]: (prev[size] || 0) + 1 }));
  };

  const decreaseSize = (size) => {
    setSelectedSizes(prev => {
      const updated = { ...prev };
      if (updated[size] <= 1) delete updated[size];
      else updated[size]--;
      return updated;
    });
  };

  useEffect(() => {
    const load = async () => {
      const data = await fetchProductById(id);
      if (!data) { router.push('/'); return; }
      setProduct(data);
      setLoading(false);
    };
    load();
  }, [id]);

  // Закрытие по Escape
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') setZoomedImage(null); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleAddToCart = () => {
    if (Object.keys(selectedSizes).length === 0) {
      error('Выберите хотя бы один размер');
      return;
    }
    Object.entries(selectedSizes).forEach(([size, qty]) => {
      addToCart(product, qty, size);
    });
    setSelectedSizes({});
    success(`${product.title} добавлен в корзину`);
  };

  const handleWishlist = () => {
    toggleWishlist(product);
    success(isInWishlist(product.id) ? 'Удалён из избранного' : 'Добавлен в избранное');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);

  return (
    <div className="min-h-screen bg-[var(--background)] pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Back */}
        <button onClick={() => router.back()}
          className="flex items-center gap-2 mb-8 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Images */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            {/* Главное фото */}
            <div
              className="aspect-[3/4] rounded-2xl overflow-hidden bg-[var(--muted)] mb-4 relative group cursor-zoom-in"
              onClick={() => setZoomedImage(product.images[activeImage])}
            >
              <img
                src={product.images[activeImage]}
                alt={product.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                <ZoomIn className="w-10 h-10 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
              </div>
            </div>

          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-6">
            <div>
              <p className="text-sm text-[var(--muted-foreground)] uppercase tracking-wider mb-2">{product.category}</p>
              <h1 className="text-3xl font-bold mb-3">{product.title}</h1>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? 'fill-[var(--gold)] text-[var(--gold)]' : 'text-[var(--muted-foreground)]'}`} />
                  ))}
                </div>
                <span className="text-sm text-[var(--muted-foreground)]">{product.rating} ({product.reviews} reviews)</span>
              </div>
              <p className="text-3xl font-bold text-[var(--gold)]">{formatPrice(product.price)}</p>
            </div>

            <p className="text-[var(--muted-foreground)] leading-relaxed">{product.description}</p>

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div>
                <p className="font-medium mb-3">Size</p>
                <div className="flex flex-wrap gap-3">
                  {product.sizes.map((size) => (
                    <div key={size} className="flex flex-col items-center gap-1">
                      <button onClick={() => toggleSize(size)}
                        className={`px-4 py-2 rounded-lg border font-medium transition-all ${selectedSizes[size]
                            ? 'bg-[var(--gold)] text-white border-[var(--gold)]'
                            : 'border-[var(--border)] hover:border-[var(--gold)]'
                          }`}>
                        {size}
                      </button>
                      {selectedSizes[size] && (
                        <div className="flex items-center gap-1">
                          <button onClick={() => decreaseSize(size)} className="w-5 h-5 rounded-full border border-[var(--border)] flex items-center justify-center hover:border-[var(--gold)]">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-medium w-4 text-center">{selectedSizes[size]}</span>
                          <button onClick={() => toggleSize(size)} className="w-5 h-5 rounded-full border border-[var(--border)] flex items-center justify-center hover:border-[var(--gold)]">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <Button onClick={handleAddToCart} className="flex-1" size="lg">
                <ShoppingBag className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
              <button onClick={handleWishlist}
                className={`p-4 rounded-xl border transition-all ${inWishlist ? 'bg-[var(--gold)] border-[var(--gold)] text-white' : 'border-[var(--border)] hover:border-[var(--gold)]'
                  }`}>
                <Heart className={`w-5 h-5 ${inWishlist ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Все фото под кнопками */}
            {product.images.length > 1 && (
              <div>
                <p className="text-sm text-[var(--muted-foreground)] mb-3 uppercase tracking-wider">Все фото ({product.images.length})</p>
                <div className="grid grid-cols-3 gap-2">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setZoomedImage(img)}
                      className="relative aspect-square rounded-xl overflow-hidden border border-[#1E2A3A] hover:border-[#4F46E5] transition-all group"
                    >
                      <img src={img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                        <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Reviews */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-8">Reviews ({product.reviews || 0})</h2>
          <ReviewForm productId={product.id} onSubmit={async (review) => {
            const updated = await addReview(product.id, review);
            if (updated) setProduct(updated);
          }} />
          <div className="mt-8 space-y-4">
            {(product.reviews_list || []).length === 0 && (
              <p className="text-[var(--muted-foreground)]">No reviews yet. Be the first!</p>
            )}
            {(product.reviews_list || []).map((review) => (
              <div key={review.id} className="p-5 bg-[var(--card)] rounded-xl border border-[var(--border)]">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium">{review.name}</p>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-[var(--gold)] text-[var(--gold)]' : 'text-[var(--muted-foreground)]'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[var(--muted-foreground)]">{review.comment}</p>
                <p className="text-xs text-[var(--muted-foreground)] mt-2">{new Date(review.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Zoom Modal */}
      <AnimatePresence>
        {zoomedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setZoomedImage(null)}
          >
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
            <motion.img
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              src={zoomedImage}
              alt=""
              className="max-w-full max-h-[90vh] object-contain rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            {/* Навигация по фото в зуме */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setZoomedImage(img); }}
                  className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${zoomedImage === img ? 'border-[#4F46E5]' : 'border-white/20'
                    }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}