'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText } from 'lucide-react';

export function LegalPageLayout({ title, updatedNote }) {
  return (
    <div className="min-h-screen bg-[var(--background)] px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--gold)] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          На главную
        </Link>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mb-5"
            style={{ background: 'var(--gradient)' }}
          >
            <FileText className="w-6 h-6 text-white" />
          </div>

          <h1 className="text-3xl font-bold mb-3">{title}</h1>
          <p className="text-sm text-[var(--muted-foreground)] mb-8">{updatedNote}</p>

          <div className="p-5 rounded-xl bg-[var(--card)] border border-[var(--border)] text-sm text-[var(--muted-foreground)] leading-relaxed">
            Текст этого раздела ещё не заполнен. Здесь будет размещена официальная информация от
            MORVE. Если у вас есть вопросы прямо сейчас — свяжитесь с нами в Telegram, мы ответим
            в ближайшее время.
          </div>

          <a
            href="https://t.me/Zyrox_rima"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-transform hover:scale-105"
            style={{ background: 'var(--gradient)' }}
          >
            Написать в Telegram
          </a>
        </motion.div>
      </div>
    </div>
  );
}
