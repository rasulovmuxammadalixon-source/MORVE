'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLang } from '../../context/LanguageContext';
import Link from 'next/link';

const faqs = [
  {
    id: 1,
    q: { ru: 'Как оформить заказ?', uz: 'Buyurtma qanday beriladi?', en: 'How to place an order?' },
    a: { ru: 'Выберите товар, добавьте в корзину, укажите размер и оформите заказ. Также можно написать напрямую в Telegram @Zyrox_rima — менеджер поможет с выбором.', uz: 'Mahsulotni tanlang, savatga qo\'shing, o\'lchamni kiriting va buyurtma bering. Shuningdek, Telegram @Zyrox_rima ga yozishingiz mumkin — menejer tanlovda yordam beradi.', en: 'Choose a product, add to cart, select size and checkout. You can also message Telegram @Zyrox_rima — our manager will help.' },
  },
  {
    id: 2,
    q: { ru: 'Откуда доставляются товары?', uz: 'Mahsulotlar qayerdan yetkaziladi?', en: 'Where are products shipped from?' },
    a: { ru: 'Все товары заказываются напрямую из Китая. Это позволяет нам предлагать актуальные тренды по доступным ценам.', uz: 'Barcha mahsulotlar to\'g\'ridan-to\'g\'ri Xitoydan buyurtma qilinadi. Bu bizga dolzarb trendlarni qulay narxlarda taklif etish imkonini beradi.', en: 'All items are ordered directly from China, which lets us offer current trends at affordable prices.' },
  },
  {
    id: 3,
    q: { ru: 'Сколько времени занимает доставка?', uz: 'Yetkazib berish qancha vaqt oladi?', en: 'How long does delivery take?' },
    a: { ru: 'Обычно от 15 до 21 рабочего дня. Срок зависит от конкретного товара и поставщика. Мы сообщаем о статусе заказа в Telegram.', uz: 'Odatda 15 dan 21 ish kunigacha. Muddati mahsulot va yetkazib beruvchiga bog\'liq. Buyurtma holati haqida Telegramda xabar beramiz.', en: 'Usually 15 to 21 business days depending on the item and supplier. We update you on order status via Telegram.' },
  },
  {
    id: 4,
    q: { ru: 'Как оплатить заказ?', uz: 'Buyurtmani qanday to\'lash mumkin?', en: 'How to pay for an order?' },
    a: { ru: 'Принимаем оплату через Payme, Click, Uzcard, а также наличными при получении в Ташкенте (Юнусабадский район).', uz: 'Payme, Click, Uzcard orqali, shuningdek Toshkentda (Yunusobod tumani) olishda naqd pul bilan to\'lov qabul qilinadi.', en: 'We accept Payme, Click, Uzcard, and cash on pickup in Tashkent (Yunusabad district).' },
  },
  {
    id: 5,
    q: { ru: 'Как узнать свой размер?', uz: 'O\'z o\'lchamimni qanday bilsam bo\'ladi?', en: 'How do I find my size?' },
    a: { ru: 'На странице каждого товара указаны доступные размеры. Если не уверены — напишите нам в Telegram @Zyrox_rima, поможем подобрать по меркам.', uz: 'Har bir mahsulot sahifasida mavjud o\'lchamlar ko\'rsatilgan. Ishonchingiz bo\'lmasa — Telegram @Zyrox_rima ga yozing, o\'lchamlar bo\'yicha yordam beramiz.', en: 'Available sizes are shown on each product page. If unsure — message @Zyrox_rima on Telegram and we\'ll help you pick by measurements.' },
  },
  {
    id: 6,
    q: { ru: 'Можно ли вернуть или обменять товар?', uz: 'Mahsulotni qaytarish yoki almashtirish mumkinmi?', en: 'Can I return or exchange an item?' },
    a: { ru: 'Да, возврат и обмен возможны в течение 7 дней при сохранении товарного вида и упаковки. Свяжитесь с нами в Telegram для оформления.', uz: 'Ha, mahsulot ko\'rinishi va qadoqlashi saqlanib qolgan bo\'lsa, 7 kun ichida qaytarish va almashtirish mumkin. Rasmiylashtirish uchun Telegram orqali bog\'laning.', en: 'Yes, returns and exchanges are possible within 7 days if the item is in original condition with packaging. Contact us on Telegram.' },
  },
  {
    id: 7,
    q: { ru: 'Есть ли пункт выдачи?', uz: 'Yetkazib berish punkti bormi?', en: 'Is there a pickup point?' },
    a: { ru: 'Да! Мы находимся в Ташкенте, Юнусабадский район. Работаем каждый день с 8:00 до 23:00. Точный адрес: yandex.uz/maps/-/CPHE6ZOG', uz: 'Ha! Biz Toshkentda, Yunusobod tumanida joylashmiz. Har kuni 8:00 dan 23:00 gacha ishlaymiz. Aniq manzil: yandex.uz/maps/-/CPHE6ZOG', en: 'Yes! We are located in Tashkent, Yunusabad district. Open every day from 8:00 to 23:00. Map: yandex.uz/maps/-/CPHE6ZOG' },
  },
  {
    id: 8,
    q: { ru: 'Как отследить мой заказ?', uz: 'Buyurtmamni qanday kuzatish mumkin?', en: 'How do I track my order?' },
    a: { ru: 'После оформления заказа менеджер свяжется с вами в Telegram и будет держать в курсе всех этапов доставки.', uz: 'Buyurtma berilgandan so\'ng menejer Telegram orqali siz bilan bog\'lanadi va yetkazib berish bosqichlari haqida xabar beradi.', en: 'After placing your order, a manager will contact you on Telegram and keep you updated on all delivery stages.' },
  },
  {
    id: 9,
    q: {
      ru: 'Доставляете ли вы по всему Узбекистану?',
      uz: 'Butun O\'zbekiston bo\'ylab yetkazib berasizmi?',
      en: 'Do you deliver across Uzbekistan?'
    },
    a: {
      ru: 'На данный момент доставка доступна только по Ташкенту. Мы сосредоточены на том, чтобы обеспечить нашим клиентам максимально качественный сервис, надёжность и комфорт на каждом этапе заказа. MORVE активно развивается, и наша цель — в будущем сделать доставку доступной по всему Узбекистану. Спасибо, что становитесь частью нашего пути и растёте вместе с нами.',
      uz: 'Hozircha yetkazib berish faqat Toshkent shahri bo‘ylab amalga oshiriladi. Biz mijozlarimizga buyurtmaning har bir bosqichida yuqori sifatli xizmat, ishonchlilik va qulaylik taqdim etishga intilamiz. MORVE faol rivojlanmoqda va kelajakda yetkazib berishni butun O‘zbekiston bo‘ylab yo‘lga qo‘yishni maqsad qilgan. Biz bilan birga rivojlanayotganingiz uchun rahmat.',
      en: 'At the moment, delivery is available only within Tashkent. We are focused on providing our customers with the highest level of service, reliability, and comfort throughout every step of the ordering process. MORVE is growing rapidly, and our goal is to make delivery available across all of Uzbekistan in the future. Thank you for being part of our journey and growing with us.'
    },
  },
  {
    id: 10,
    q: { ru: 'Как связаться с вами быстро?', uz: 'Siz bilan qanday tez bog\'lanish mumkin?', en: 'How to contact you quickly?' },
    a: { ru: 'Самый быстрый способ — написать в Telegram @Zyrox_rima. Также можно позвонить: +998 88 705 31 42. Работаем каждый день с 8:00 до 23:00.', uz: 'Eng tezkor usul — Telegram @Zyrox_rima ga yozish. Shuningdek qo\'ng\'iroq qilishingiz mumkin: +998 88 705 31 42. Har kuni 8:00 dan 23:00 gacha ishlaymiz.', en: 'Fastest way — message Telegram @Zyrox_rima. You can also call: +998 88 705 31 42. We work every day from 8:00 to 23:00.' },
  },
];

export default function FAQPage() {
  const [openId, setOpenId] = useState(null);
  const { t, lang } = useLang();

  const get = (field) => typeof field === 'object' ? (field[lang] || field.ru) : field;

  const title = { ru: 'Частые вопросы', uz: 'Ko\'p so\'raladigan savollar', en: 'Frequently Asked Questions' }[lang];
  const desc = { ru: 'Всё что нужно знать о заказах, доставке и оплате', uz: 'Buyurtmalar, yetkazib berish va to\'lov haqida bilishingiz kerak bo\'lgan hamma narsa', en: 'Everything you need to know about orders, delivery and payment' }[lang];
  const stillQ = { ru: 'Остались вопросы?', uz: 'Savollar qoldimi?', en: 'Still have questions?' }[lang];
  const stillDesc = { ru: 'Напишите нам в Telegram — ответим быстро!', uz: 'Telegramda yozing — tez javob beramiz!', en: 'Message us on Telegram — we respond fast!' }[lang];
  const contactBtn = { ru: 'Написать в Telegram', uz: 'Telegramga yozish', en: 'Message on Telegram' }[lang];

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4F46E5]/40 bg-[#4F46E5]/10 mb-6">
            <Zap className="w-4 h-4 text-[#4F46E5]" />
            <span className="text-sm font-medium text-[#4F46E5] tracking-widest uppercase">FAQ</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{title}</h1>
          <p className="text-[var(--muted-foreground)]">{desc}</p>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <motion.div key={faq.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-[var(--card)] rounded-2xl border border-[#1E2A3A] overflow-hidden hover:border-[#4F46E5]/30 transition-colors">
              <button onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
                className="w-full flex items-center justify-between p-6 text-left gap-4">
                <span className="font-semibold">{get(faq.q)}</span>
                <ChevronDown className={cn("w-5 h-5 flex-shrink-0 text-[#4F46E5] transition-transform duration-300",
                  openId === faq.id && "rotate-180")} />
              </button>
              <AnimatePresence>
                {openId === faq.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                    <div className="px-6 pb-6 text-[var(--muted-foreground)] leading-relaxed border-t border-[#1E2A3A] pt-4">
                      {faq.id === 7 ? (
                        <>
                          {lang === 'ru' && (
                            <>
                              Да! Мы находимся в Ташкенте, Юнусабадский район. Работаем каждый день с 8:00 до 23:00.
                              {' '}
                              Точный адрес:
                              {' '}
                              <a
                                href="https://yandex.uz/maps/-/CPHE6ZOG"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#4F46E5] hover:underline"
                              >
                                Открыть на карте
                              </a>
                            </>
                          )}

                          {lang === 'uz' && (
                            <>
                              Ha! Biz Toshkentda, Yunusobod tumanida joylashmiz. Har kuni 8:00 dan 23:00 gacha ishlaymiz.
                              {' '}
                              Aniq manzil:
                              {' '}
                              <a
                                href="https://yandex.uz/maps/-/CPHE6ZOG"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#4F46E5] hover:underline"
                              >
                                Xaritani ochish
                              </a>
                            </>
                          )}

                          {lang === 'en' && (
                            <>
                              Yes! We are located in Tashkent, Yunusabad district. Open every day from 8:00 to 23:00.
                              {' '}
                              Map:
                              {' '}
                              <a
                                href="https://yandex.uz/maps/-/CPHE6ZOG"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#4F46E5] hover:underline"
                              >
                                Open map
                              </a>
                            </>
                          )}
                        </>
                      ) : (
                        get(faq.a)
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="mt-12 text-center p-8 rounded-2xl border border-[#1E2A3A] relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0B1120, #111827)' }}>
          <div className="absolute top-0 right-0 w-40 h-40 bg-[#6D28D9]/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#2563EB]/10 rounded-full blur-2xl" />
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">{stillQ}</h3>
            <p className="text-[var(--muted-foreground)] mb-6">{stillDesc}</p>
            <a href="https://t.me/Zyrox_rima" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#6D28D9] via-[#4F46E5] to-[#2563EB] text-white font-medium hover:opacity-90 transition-opacity">
              {contactBtn}
            </a>
          </div>
        </motion.div>

      </div>
    </div>
  );
}