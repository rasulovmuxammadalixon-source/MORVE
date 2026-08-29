'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShoppingBag, Heart, ChevronDown, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLang } from '../context/LanguageContext';

const languages = [
  { code: 'ru', label: 'RU', flag: '🇷🇺' },
  { code: 'uz', label: 'UZ', flag: '🇺🇿' },
  { code: 'en', label: 'EN', flag: '🇬🇧' },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const { getCartCount } = useCart();
  const { unseenCount: wishlistCount } = useWishlist();
  const { lang, setLang, t } = useLang();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const cartCount = getCartCount();

  const navLinks = [
    { name: t.nav.home, href: '/' },
    { name: t.nav.products, href: '/products' },
    { name: t.nav.faq, href: '/faq' },
    { name: t.nav.contact, href: '/contact' },
  ];

  const categories = [
    { name: t.nav.clothing, href: '/products?category=clothing' },
    { name: t.nav.shoes, href: '/products?category=shoes' },
    { name: t.nav.accessories, href: '/products?category=accessories' },
  ];

  const currentLang = languages.find(l => l.code === lang);

  return (
    <header className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      isScrolled
        ? 'bg-[var(--background)]/95 backdrop-blur-md border-b border-[var(--border)] py-3'
        : 'bg-transparent py-5'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <span className="text-2xl font-bold tracking-wider" style={{
              background: 'linear-gradient(90deg, #6D28D9, #4F46E5, #2563EB)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              MORVE
            </span>
            <motion.div
              animate={{ y: [0, -4, 0], scale: [1, 1.05, 1], opacity: [1, 0.85, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <svg width="22" height="22" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg"
                className="drop-shadow-[0_0_12px_rgba(99,102,241,0.7)]">
                <defs>
                  <linearGradient id="morveGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="50%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                </defs>
                <circle cx="60" cy="60" r="52" stroke="url(#morveGradient)" strokeWidth="2" opacity="0.7" />
                <path d="M66 15L35 68H57L49 105L85 48H62L66 15Z" fill="url(#morveGradient)" />
              </svg>
              <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full" />
            </motion.div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link key={link.name} href={link.href}
                className={cn(
                  'text-sm font-medium transition-colors relative py-2',
                  pathname === link.href ? 'text-[var(--gold)]' : 'text-[var(--foreground)] hover:text-[var(--gold)]'
                )}>
                {link.name}
                {pathname === link.href && (
                  <motion.div layoutId="navbar-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--gold)]" />
                )}
              </Link>
            ))}

            {/* Categories dropdown */}
            <div className="relative">
              <button onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex items-center gap-1 text-sm font-medium text-[var(--foreground)] hover:text-[var(--gold)] transition-colors py-2">
                {t.nav.categories}
                <ChevronDown className={cn('w-4 h-4 transition-transform', isCategoriesOpen && 'rotate-180')} />
              </button>
              <AnimatePresence>
                {isCategoriesOpen && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-48 py-2 bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl">
                    {categories.map((cat) => (
                      <Link key={cat.name} href={cat.href}
                        className="block px-4 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--muted)] hover:text-[var(--gold)] transition-colors"
                        onClick={() => setIsCategoriesOpen(false)}>
                        {cat.name}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">

            {/* Language switcher — desktop only now, moved to Profile on mobile */}
            <div className="relative hidden md:block">
              <button onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1E2A3A] hover:border-[#4F46E5] hover:bg-[#4F46E5]/10 transition-all text-sm font-medium cursor-pointer">
                <span>{currentLang?.flag}</span>
                <span className="text-[#4F46E5]">{currentLang?.label}</span>
                <ChevronDown className={cn('w-3 h-3 text-[#4F46E5] transition-transform', isLangOpen && 'rotate-180')} />
              </button>
              <AnimatePresence>
                {isLangOpen && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className="absolute justify-center top-full mt-2 w-24 py-1 bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl z-50">
                    {languages.map((l) => (
                      <button key={l.code}
                        onClick={() => { setLang(l.code); setIsLangOpen(false); }}
                        className={cn(
                          'flex items-center gap-2 w-full px-3 py-2 text-sm transition-colors cursor-pointer',
                          lang === l.code
                            ? 'text-[#4F46E5] bg-[#4F46E5]/10'
                            : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
                        )}>
                        <span>{l.flag}</span>
                        <span>{l.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link href="/wishlist">
              <button className="p-2.5 rounded-full hover:bg-[var(--muted)] transition-colors relative">
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--gold)] text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>
            </Link>

            <Link href="/cart" className="hidden md:block">
              <button className="p-2.5 rounded-full hover:bg-[var(--muted)] transition-colors relative">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--gold)] text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </Link>

            <Link href="/profile" className="hidden md:block">
              <button className="p-2.5 rounded-full hover:bg-[var(--muted)] transition-colors">
                <User className="w-5 h-5" />
              </button>
            </Link>

            {/* Mobile menu */}
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2.5 rounded-full hover:bg-[var(--muted)] transition-colors">
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[var(--background)] border-t border-[var(--border)]">
            <nav className="max-w-7xl mx-auto px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link key={link.name} href={link.href}
                  className={cn(
                    'block px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                    pathname === link.href ? 'bg-[var(--gold)] text-white' : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
                  )}>
                  {link.name}
                </Link>
              ))}
              <div className="pt-2 border-t border-[var(--border)]">
                <p className="px-4 text-xs text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                  {t.nav.categories}
                </p>
                {categories.map((cat) => (
                  <Link key={cat.name} href={cat.href}
                    className="block px-4 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--muted)] rounded-lg transition-colors">
                    {cat.name}
                  </Link>
                ))}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}