'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Instagram, MapPin, Clock, Send, Zap, Phone, ChevronDown } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.74a4.85 4.85 0 01-1.01-.05z" />
  </svg>
);

const socialLinks = [
  { name: 'TikTok', icon: TikTokIcon, href: 'https://tiktok.com/@_morve_ebl' },
  { name: 'Instagram', icon: Instagram, href: 'https://instagram.com/_morve_ebl' },
  { name: 'Telegram', icon: Send, href: 'https://t.me/MorveEBL' },
];

const tx = {
  ru: {
    desc: 'Свободный стиль для молодых и дерзких. Трендовая одежда прямо из Китая — быстро, стильно, доступно.',
    order_tg: 'Заказать в Telegram',
    address: 'Ташкент, Юнусабадский район',
    hours: '8:00 – 23:00',
    shop: 'Магазин',
    company: 'Компания',
    legal: 'Правовая информация',
    links: {
      shop: ['Все товары', 'Одежда', 'Обувь', 'Аксессуары'],
      company: ['Главная', 'FAQ', 'Контакты'],
      legal: ['Политика конфиденциальности', 'Условия использования', 'Политика доставки', 'Политика возврата'],
    },
    copy: 'BE WITH US',
  },
  uz: {
    desc: 'Yosh va jasurlar uchun erkin uslub. Xitoydan to\'g\'ridan-to\'g\'ri trend kiyimlar — tez, stilish, arzon.',
    order_tg: 'Telegramda buyurtma berish',
    address: 'Toshkent, Yunusobod tumani',
    hours: '8:00 – 23:00',
    shop: 'Do\'kon',
    company: 'Kompaniya',
    legal: 'Huquqiy ma\'lumot',
    links: {
      shop: ['Barcha mahsulotlar', 'Kiyim', 'Oyoq kiyim', 'Aksessuarlar'],
      company: ['Bosh sahifa', 'FAQ', 'Aloqa'],
      legal: ['Maxfiylik siyosati', 'Foydalanish shartlari', 'Yetkazib berish siyosati', 'Qaytarish siyosati'],
    },
    copy: 'BE WITH US',
  },
  en: {
    desc: 'Free style for the young and bold. Trendy clothes straight from China — fast, stylish, affordable.',
    order_tg: 'Order on Telegram',
    address: 'Tashkent, Yunusabad district',
    hours: '8:00 – 23:00',
    shop: 'Shop',
    company: 'Company',
    legal: 'Legal',
    links: {
      shop: ['All Products', 'Clothing', 'Shoes', 'Accessories'],
      company: ['Home', 'FAQ', 'Contact'],
      legal: ['Privacy Policy', 'Terms of Service', 'Shipping Policy', 'Return Policy'],
    },
    copy: 'BE WITH US',
  },
};

const shopHrefs = ['/products', '/products?category=clothing', '/products?category=shoes', '/products?category=accessories'];
const companyHrefs = ['/', '/faq', '/contact'];
const legalHrefs = ['/privacy', '/terms', '/shipping', '/returns'];

export function Footer() {
  const { lang } = useLang();
  const t = tx[lang] || tx.ru;
  const [openSection, setOpenSection] = useState(null);
  const pathname = usePathname();

  if (pathname === '/profile') return null;

  const linkGroups = [
    { key: 'shop', title: t.shop, links: t.links.shop, hrefs: shopHrefs },
    { key: 'company', title: t.company, links: t.links.company, hrefs: companyHrefs },
    { key: 'legal', title: t.legal, links: t.links.legal, hrefs: legalHrefs },
  ];

  return (
    <footer className="bg-[var(--card)] border-t border-[#1E2A3A] pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 md:gap-12">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <Zap className="w-6 h-6 text-[#4F46E5]" />
              <span className="text-3xl font-black tracking-wider" style={{
                background: 'linear-gradient(90deg, #6D28D9, #4F46E5, #2563EB)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                MORVE
              </span>
            </Link>

            <p className="text-[var(--muted-foreground)] mb-5 max-w-sm leading-relaxed text-sm">
              {t.desc}
            </p>

            <div className="flex flex-wrap gap-2">
              <a href="https://t.me/Zyrox_rima" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4F46E5]/40 bg-[#4F46E5]/10 text-[#4F46E5] text-sm font-medium hover:bg-[#4F46E5]/20 transition-colors">
                <Send className="w-4 h-4" />
                {t.order_tg}
              </a>

              <a href="https://yandex.uz/maps/-/CPHE6ZOG" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4F46E5]/40 bg-[#4F46E5]/10 text-[#4F46E5] text-sm font-medium hover:bg-[#4F46E5]/20 transition-colors">
                <MapPin className="w-4 h-4" />
                {t.address}
              </a>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4F46E5]/40 bg-[#4F46E5]/10 text-[#4F46E5] text-sm font-medium">
                <Phone className="w-4 h-4" />
                <span>+998 88 705 31 42</span>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4F46E5]/40 bg-[#4F46E5]/10 text-[#4F46E5] text-sm font-medium">
                <Clock className="w-4 h-4" />
                <span>{t.hours}</span>
              </div>
            </div>
          </div>

          {/* Link columns — desktop only, mobile uses accordion below */}
          {linkGroups.map((group) => (
            <div key={group.key} className="hidden md:block">
              <h4 className="font-semibold text-[var(--foreground)] mb-4">{group.title}</h4>
              <ul className="space-y-3">
                {group.links.map((name, i) => (
                  <li key={i}>
                    <Link href={group.hrefs[i]} className="text-sm text-[var(--muted-foreground)] hover:text-[#4F46E5] transition-colors">
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Mobile accordion */}
        <div className="md:hidden mt-8 border-t border-[#1E2A3A]">
          {linkGroups.map((group, idx) => {
            const isOpen = openSection === idx;
            return (
              <div key={group.key} className="border-b border-[#1E2A3A]">
                <button
                  onClick={() => setOpenSection(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between py-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="font-semibold text-[var(--foreground)]">{group.title}</span>
                  <ChevronDown className={`w-4 h-4 text-[var(--muted-foreground)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <ul className="pb-4 space-y-3">
                        {group.links.map((name, i) => (
                          <li key={i}>
                            <Link href={group.hrefs[i]} className="block text-sm text-[var(--muted-foreground)] hover:text-[#4F46E5] transition-colors">
                              {name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#1E2A3A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-[var(--muted-foreground)]">
              {'© 2026 MORVE — '}
              <span className="text-[#4F46E5] font-medium">{t.copy}</span>
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" title={social.name}
                  className="p-2.5 rounded-full bg-[#111827] border border-[#1E2A3A] hover:border-[#4F46E5] hover:text-[#4F46E5] hover:bg-[#4F46E5]/10 transition-all text-[var(--muted-foreground)]">
                  <social.icon />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}