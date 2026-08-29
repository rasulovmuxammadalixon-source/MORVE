'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Zap } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ProductCard } from '../components/ProductCard';
import { categories } from '../lib/data';
import { fetchFeaturedProducts, fetchBestSellers, fetchTestimonials } from '../lib/api';
import { useLang } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

export default function Home() {
  const { t } = useLang();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [testimonialsData, setTestimonialsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subEmail, setSubEmail] = useState('');
  const [subLoading, setSubLoading] = useState(false);
  const { success, error } = useToast(); // добавь useToast импорт

  const handleSubscribe = async () => {
    if (!subEmail) return;
    setSubLoading(true);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: subEmail }),
      });
      if (res.ok) {
        success(t.home.newsletter_success || '🎉 Вы подписаны!');
        setSubEmail('');
      } else if (res.status === 409) {
        error('Этот email уже подписан');
      } else {
        error('Ошибка, попробуйте снова');
      }
    } catch {
      error('Ошибка соединения');
    }
    setSubLoading(false);
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [featured, best, testData] = await Promise.all([
        fetchFeaturedProducts(),
        fetchBestSellers(),
        fetchTestimonials(),
      ]);
      setFeaturedProducts(featured);
      setBestSellers(best);
      setTestimonialsData(testData);
      setLoading(false);
    };
    loadData();
  }, []);

  return (
    <div className="min-h-screen">

      {/* HERO */}
      <section className="relative min-h-screen overflow-hidden flex items-center">
        <div className="absolute inset-0 bg-[#030712]" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#6D28D9]/20 via-transparent to-[#2563EB]/10" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#6D28D9]/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#2563EB]/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#4F46E5]/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'linear-gradient(#4F46E5 1px, transparent 1px), linear-gradient(90deg, #4F46E5 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-24">
          <div className="max-w-4xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4F46E5]/40 bg-[#4F46E5]/10 mb-8">
              <Zap className="w-4 h-4 text-[#4F46E5]" />
              <span className="text-sm font-medium text-[#4F46E5] tracking-widest uppercase">{t.home.badge}</span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
              className="text-6xl md:text-8xl font-black text-white mb-6 leading-none tracking-tight">
              {t.home.hero_title_1}
              <br />
              <span style={{
                background: 'linear-gradient(90deg, #6D28D9, #4F46E5, #2563EB)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                {t.home.hero_title_2}
              </span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-[#6474BB] mb-10 max-w-xl leading-relaxed">
              {t.home.hero_desc}
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-16">
              <Link href="/products">
                <Button size="lg" className="text-base px-8">
                  {t.home.shop_btn}
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/products?sort=newest">
                <Button variant="outline" size="lg" className="text-base px-8">
                  {t.home.new_arrivals_btn}
                </Button>
              </Link>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-10">
              {[
                { num: '500+', label: t.home.stats_products },
                { num: '10K+', label: t.home.stats_customers },
                { num: '4.9★', label: t.home.stats_rating },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-3xl font-black" style={{
                    background: 'linear-gradient(90deg, #6D28D9, #2563EB)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>{stat.num}</p>
                  <p className="text-sm text-[#6474BB] mt-1">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="text-xs text-[#6474BB] tracking-widest uppercase">Scroll</span>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-px h-8 bg-gradient-to-b from-[#4F46E5] to-transparent" />
        </motion.div>
      </section>

      {/* Categories */}
      <section className="py-12 sm:py-16 md:py-20 bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10 md:mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10 mb-4">
              <span className="text-xs text-[#4F46E5] tracking-widest uppercase">{t.home.categories_badge}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.home.categories_title}</h2>
            <p className="text-[var(--muted-foreground)] max-w-2xl mx-auto">{t.home.categories_desc}</p>
          </motion.div>
          <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-8">
            {categories.map((category, index) => (
              <motion.div key={category.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}>
                <Link href={`/products?category=${category.slug}`}>
                  <div className="group relative aspect-[3/4] sm:aspect-[4/5] rounded-lg sm:rounded-2xl overflow-hidden border border-[#1E2A3A] hover:border-[#4F46E5]/50 transition-all duration-300">
                    <img src={category.image} alt={category.name} className="w-full h-full object-cover transition-transform duration-500 md:group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/90 via-[#030712]/30 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-5 md:p-8">
                      <h3 className="text-xs sm:text-lg md:text-2xl font-bold text-white mb-0.5 sm:mb-2 leading-tight">{t.nav[category.slug] || category.name}</h3>
                      <span className="hidden sm:flex text-white/60 items-center gap-2 text-sm group-hover:text-[#4F46E5] transition-colors">
                        {t.home.shop_now} <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 sm:py-16 md:py-20 bg-[var(--card)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 md:mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10 mb-4">
                <span className="text-xs text-[#4F46E5] tracking-widest uppercase">{t.home.new_arrivals_badge}</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">{t.home.new_arrivals_title}</h2>
              <p className="text-[var(--muted-foreground)]">{t.home.new_arrivals_desc}</p>
            </div>
            <Link href="/products" className="self-start sm:self-auto">
              <Button variant="outline">{t.home.view_all} <ArrowRight className="ml-2 w-4 h-4" /></Button>
            </Link>
          </motion.div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-12 sm:py-16 md:py-20 bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 md:mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10 mb-4">
                <span className="text-xs text-[#4F46E5] tracking-widest uppercase">{t.home.bestsellers_badge}</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">{t.home.bestsellers_title}</h2>
              <p className="text-[var(--muted-foreground)]">{t.home.bestsellers_desc}</p>
            </div>
            <Link href="/products?sort=rating" className="self-start sm:self-auto">
              <Button variant="outline">{t.home.view_all} <ArrowRight className="ml-2 w-4 h-4" /></Button>
            </Link>
          </motion.div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {bestSellers.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 sm:py-16 md:py-20 bg-[var(--card)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10 md:mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10 mb-4">
              <span className="text-xs text-[#4F46E5] tracking-widest uppercase">{t.home.reviews_badge}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.home.reviews_title}</h2>
            <p className="text-[var(--muted-foreground)] max-w-2xl mx-auto">{t.home.reviews_desc}</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {testimonialsData.map((testimonial, index) => (
              <motion.div key={testimonial.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}
                className="bg-[var(--background)] p-8 rounded-2xl border border-[#1E2A3A] hover:border-[#4F46E5]/40 transition-colors">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-[#4F46E5] text-[#4F46E5]" />
                  ))}
                </div>
                <p className="text-[var(--foreground)] mb-6 italic">{'"'}{testimonial.content}{'"'}</p>
                <div className="flex items-center gap-4">
                  <img src={testimonial.image} alt={testimonial.name} width={48} height={48} className="rounded-full object-cover" />
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-[var(--muted-foreground)]">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-12 sm:py-16 md:py-20 bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="relative rounded-3xl p-8 sm:p-12 md:p-20 text-center overflow-hidden border border-[#1E2A3A]"
            style={{ background: 'linear-gradient(135deg, #0B1120 0%, #111827 100%)' }}>
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#6D28D9]/15 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-3xl" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#4F46E5]/30 bg-[#4F46E5]/10 mb-6">
                <Zap className="w-3 h-3 text-[#4F46E5]" />
                <span className="text-xs text-[#4F46E5] tracking-widest uppercase">{t.home.newsletter_badge}</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.home.newsletter_title}</h2>
              <p className="text-[var(--muted-foreground)] max-w-xl mx-auto mb-8">{t.home.newsletter_desc}</p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input
                  type="email"
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubscribe()}
                  placeholder={t.home.newsletter_placeholder}
                  className="flex-1 px-6 py-4 rounded-full border border-[#1E2A3A] bg-[#030712] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] text-white placeholder:text-[#6474BB]"
                />
                <Button size="lg" className="px-8 rounded-full" onClick={handleSubscribe} loading={subLoading}>
                  {t.home.newsletter_btn}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}