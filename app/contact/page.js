"use client";

import { motion } from "framer-motion";
import { Phone, MapPin, Clock, Send, Mail, Instagram } from "lucide-react";
import { useLang } from "../../context/LanguageContext";

const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.74a4.85 4.85 0 01-1.01-.05z"/>
  </svg>
);

export default function ContactPage() {
  const { t, lang } = useLang();

  const contacts = [
    {
      icon: Phone,
      title: { ru: 'Телефон', uz: 'Telefon', en: 'Phone' },
      value: '+998 88 705 31 42',
      href: 'tel:+998887053142',
      desc: { ru: 'Звоните в любое время', uz: 'Istalgan vaqt qo\'ng\'iring', en: 'Call us anytime' },
    },
    {
      icon: Mail,
      title: { ru: 'Email', uz: 'Email', en: 'Email' },
      value: 'Ismoilovisroil324@gmail.com',
      href: 'mailto:Ismoilovisroil324@gmail.com',
      desc: { ru: 'Пишите нам', uz: 'Bizga yozing', en: 'Write to us' },
    },
    {
      icon: MapPin,
      title: { ru: 'Адрес', uz: 'Manzil', en: 'Address' },
      value: { ru: 'Ташкент, Юнусабадский район', uz: 'Toshkent, Yunusobod tumani', en: 'Tashkent, Yunusabad district' },
      href: 'https://yandex.uz/maps/-/CPHE6ZOG',
      desc: { ru: 'Пункт выдачи', uz: 'Yetkazib berish punkti', en: 'Pickup point' },
    },
    {
      icon: Clock,
      title: { ru: 'Часы работы', uz: 'Ish vaqti', en: 'Working hours' },
      value: { ru: 'Каждый день 8:00 – 23:00', uz: 'Har kuni 8:00 – 23:00', en: 'Every day 8:00 – 23:00' },
      href: null,
      desc: { ru: 'Без выходных', uz: 'Dam olish kunlarisiz', en: 'No days off' },
    },
  ];

  const socials = [
    {
      icon: Send,
      name: 'Telegram канал',
      handle: '@MorveEBL',
      href: 'https://t.me/MorveEBL',
      color: '#4F46E5',
      desc: { ru: 'Новинки и акции', uz: 'Yangiliklar va aksiyalar', en: 'News and deals' },
    },
    {
      icon: Send,
      name: 'Telegram заказы',
      handle: '@Zyrox_rima',
      href: 'https://t.me/Zyrox_rima',
      color: '#2563EB',
      desc: { ru: 'Оформить заказ', uz: 'Buyurtma berish', en: 'Place an order' },
    },
    {
      icon: Instagram,
      name: 'Instagram',
      handle: '@_morve_ebl',
      href: 'https://instagram.com/_morve_ebl',
      color: '#E1306C',
      desc: { ru: 'Фото и видео', uz: 'Foto va video', en: 'Photos and videos' },
    },
    {
      icon: TikTokIcon,
      name: 'TikTok',
      handle: '@_morve_ebl',
      href: 'https://tiktok.com/@_morve_ebl',
      color: '#94A3B8',
      desc: { ru: 'Наши видео', uz: 'Bizning videolar', en: 'Our videos' },
    },
  ];

  const faqItems = [
    {
      q: { ru: 'Как оформить заказ?', uz: 'Buyurtma qanday beriladi?', en: 'How to place an order?' },
      a: { ru: 'Добавьте товары в корзину и оформите заказ на сайте, или напишите нам в Telegram @Zyrox_rima.', uz: 'Mahsulotlarni savatga qo\'shing va saytda buyurtma bering yoki Telegram @Zyrox_rima ga yozing.', en: 'Add items to cart and checkout on the site, or message us on Telegram @Zyrox_rima.' },
    },
    {
      q: { ru: 'Как долго идёт доставка?', uz: 'Yetkazib berish qancha vaqt oladi?', en: 'How long does delivery take?' },
      a: { ru: 'Товары доставляются из Китая. Обычно 15–21 рабочих дней в зависимости от позиции.', uz: 'Mahsulotlar Xitoydan yetkaziladi. Odatda 15–21 ish kuni.', en: 'Items are shipped from China. Usually 15–21 business days depending on the item.' },
    },
    {
      q: { ru: 'Можно ли вернуть товар?', uz: 'Mahsulotni qaytarish mumkinmi?', en: 'Can I return an item?' },
      a: { ru: 'Да, в течение 7 дней при сохранении товарного вида. Свяжитесь с нами в Telegram.', uz: 'Ha, 7 kun ichida tovar ko\'rinishi saqlanib qolsa. Telegram orqali bog\'laning.', en: 'Yes, within 7 days if the item is in original condition. Contact us via Telegram.' },
    },
    {
      q: { ru: 'Как оплатить заказ?', uz: 'Buyurtmani qanday to\'lash mumkin?', en: 'How to pay for an order?' },
      a: { ru: 'Принимаем оплату через Payme, Click, Uzcard и наличными при получении.', uz: 'Payme, Click, Uzcard va olishda naqd pul orqali to\'lov qabul qilinadi.', en: 'We accept payment via Payme, Click, Uzcard and cash on delivery.' },
    },
  ];

  const get = (field) => typeof field === 'object' ? (field[lang] || field.ru) : field;

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4F46E5]/40 bg-[#4F46E5]/10 mb-6">
            <span className="text-sm font-medium text-[#4F46E5] tracking-widest uppercase">
              {{ ru: 'Связаться с нами', uz: 'Biz bilan bog\'laning', en: 'Contact Us' }[lang]}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {{ ru: 'Мы всегда на связи', uz: 'Biz doim aloqdamiz', en: 'We\'re always here' }[lang]}
          </h1>
          <p className="text-[var(--muted-foreground)] max-w-2xl mx-auto">
            {{ ru: 'Напишите нам в Telegram или позвоните — ответим быстро!', uz: 'Telegramda yozing yoki qo\'ng\'iring — tez javob beramiz!', en: 'Message us on Telegram or call — we respond fast!' }[lang]}
          </p>
        </motion.div>

        {/* Contact cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {contacts.map((c, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              {c.href ? (
                <a href={c.href} target={c.href.startsWith('http') ? '_blank' : '_self'} rel="noopener noreferrer"
                  className="block p-6 bg-[var(--card)] rounded-2xl border border-[#1E2A3A] hover:border-[#4F46E5]/50 transition-all hover:-translate-y-1 group">
                  <div className="w-12 h-12 rounded-full bg-[#4F46E5]/10 flex items-center justify-center mb-4 group-hover:bg-[#4F46E5]/20 transition-colors">
                    <c.icon className="w-6 h-6 text-[#4F46E5]" />
                  </div>
                  <h3 className="font-semibold mb-1">{get(c.title)}</h3>
                  <p className="text-[#4F46E5] text-sm font-medium mb-1 break-all">{get(c.value)}</p>
                  <p className="text-[var(--muted-foreground)] text-xs">{get(c.desc)}</p>
                </a>
              ) : (
                <div className="p-6 bg-[var(--card)] rounded-2xl border border-[#1E2A3A]">
                  <div className="w-12 h-12 rounded-full bg-[#4F46E5]/10 flex items-center justify-center mb-4">
                    <c.icon className="w-6 h-6 text-[#4F46E5]" />
                  </div>
                  <h3 className="font-semibold mb-1">{get(c.title)}</h3>
                  <p className="text-[#4F46E5] text-sm font-medium mb-1">{get(c.value)}</p>
                  <p className="text-[var(--muted-foreground)] text-xs">{get(c.desc)}</p>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Socials */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-16">
          <h2 className="text-2xl font-bold mb-6">
            {{ ru: 'Мы в соцсетях', uz: 'Ijtimoiy tarmoqlar', en: 'Social media' }[lang]}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {socials.map((s, i) => (
              <a key={i} href={s.href} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 p-5 bg-[var(--card)] rounded-2xl border border-[#1E2A3A] hover:border-[#4F46E5]/50 transition-all hover:-translate-y-1 group">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
                  style={{ background: s.color + '20', color: s.color }}>
                  <s.icon />
                </div>
                <div>
                  <p className="font-medium text-sm">{s.name}</p>
                  <p className="text-xs font-medium" style={{ color: s.color }}>{s.handle}</p>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{get(s.desc)}</p>
                </div>
              </a>
            ))}
          </div>
        </motion.div>

        {/* FAQ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-2xl font-bold mb-6">
            {{ ru: 'Частые вопросы', uz: 'Ko\'p so\'raladigan savollar', en: 'FAQ' }[lang]}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqItems.map((item, i) => (
              <div key={i} className="p-6 bg-[var(--card)] rounded-2xl border border-[#1E2A3A]">
                <h3 className="font-semibold text-[#4F46E5] mb-2">{get(item.q)}</h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{get(item.a)}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Map CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="mt-12 p-8 rounded-2xl border border-[#1E2A3A] text-center"
          style={{ background: 'linear-gradient(135deg, #0B1120, #111827)' }}>
          <MapPin className="w-10 h-10 text-[#4F46E5] mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">
            {{ ru: 'Найти нас на карте', uz: 'Xaritada topish', en: 'Find us on the map' }[lang]}
          </h3>
          <p className="text-[var(--muted-foreground)] mb-6">
            {{ ru: 'Ташкент, Юнусабадский район', uz: 'Toshkent, Yunusobod tumani', en: 'Tashkent, Yunusabad district' }[lang]}
          </p>
          <a href="https://yandex.uz/maps/-/CPHE6ZOG" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#6D28D9] via-[#4F46E5] to-[#2563EB] text-white font-medium hover:opacity-90 transition-opacity">
            <MapPin className="w-4 h-4" />
            {{ ru: 'Открыть в Яндекс Картах', uz: 'Yandex Xaritada ochish', en: 'Open in Yandex Maps' }[lang]}
          </a>
        </motion.div>

      </div>
    </div>
  );
}