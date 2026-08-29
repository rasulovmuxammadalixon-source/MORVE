'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, ShoppingBag, Heart, HelpCircle, MessageCircle,
  Globe, ChevronRight, LogOut, Eye, EyeOff, Loader2,
  Pencil, Lock, Star, Trash2, Plus,
} from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { PhoneInput, digitsFromPhone } from '../../components/ui/PhoneInput';

const AddressMapPicker = dynamic(() => import('../../components/AddressMapPicker'), {
  ssr: false,
  loading: () => (
    <div className="h-[220px] rounded-lg border border-[var(--border)] bg-[var(--muted)] animate-pulse" />
  ),
});

const languages = [
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'uz', label: "O'zbekcha", flag: '🇺🇿' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
];

function AuthForms() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', location: null, telegram: '', password: '' });
  const { login, register } = useAuth();
  const { success, error } = useToast();

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (digitsFromPhone(form.phone).length !== 9) {
      error('Введите номер телефона полностью — 9 цифр');
      return;
    }
    if (mode === 'register' && !form.location?.address) {
      error('Отметьте точный адрес доставки на карте');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ phone: form.phone, password: form.password });
        success('Вы вошли в аккаунт');
      } else {
        await register({ ...form, address: form.location?.address, addressLat: form.location?.lat, addressLng: form.location?.lng });
        success('Аккаунт создан');
      }
    } catch (err) {
      error(err.message || 'Что-то пошло не так');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5 mb-6">
      <div className="flex rounded-lg bg-[var(--muted)] p-1 mb-5">
        {['login', 'register'].map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === m ? 'bg-[var(--gold)] text-black' : 'text-[var(--muted-foreground)]'
            }`}
          >
            {m === 'login' ? 'Вход' : 'Регистрация'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <AnimatePresence initial={false}>
          {mode === 'register' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <input
                required
                value={form.name}
                onChange={handleChange('name')}
                type="text"
                placeholder="Имя"
                className="w-full px-4 py-2.5 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors mb-3"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <PhoneInput value={form.phone} onChange={(v) => setForm((f) => ({ ...f, phone: v }))} />

        <AnimatePresence initial={false}>
          {mode === 'register' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden space-y-3 pt-3"
            >
              <input
                value={form.email}
                onChange={handleChange('email')}
                type="email"
                placeholder="Email (необязательно)"
                className="w-full px-4 py-2.5 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors"
              />
              <input
                value={form.telegram}
                onChange={handleChange('telegram')}
                type="text"
                placeholder="Telegram (например @username)"
                className="w-full px-4 py-2.5 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative">
          <input
            required
            value={form.password}
            onChange={handleChange('password')}
            type={showPassword ? 'text' : 'password'}
            placeholder="Пароль"
            minLength={6}
            className="w-full px-4 py-2.5 pr-11 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Адрес — намеренно в самом низу формы, последним полем перед кнопкой */}
        <AnimatePresence initial={false}>
          {mode === 'register' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden pt-1"
            >
              <label className="block text-sm font-medium mb-2 text-[var(--foreground)]">
                Адрес доставки
              </label>
              <AddressMapPicker
                value={form.location}
                onChange={(loc) => setForm((f) => ({ ...f, location: loc }))}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-60"
          style={{ background: 'var(--gradient)' }}
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>
      </form>
    </div>
  );
}

function AddressManager({ addresses, onChange }) {
  const [addingNew, setAddingNew] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newLocation, setNewLocation] = useState(null);

  const handleSetDefault = (idx) => {
    onChange(addresses.map((a, i) => ({ ...a, isDefault: i === idx })));
  };

  const handleDelete = (idx) => {
    const next = addresses.filter((_, i) => i !== idx);
    if (next.length && !next.some((a) => a.isDefault)) next[0].isDefault = true;
    onChange(next);
  };

  const handleAddConfirm = () => {
    if (!newLocation?.address) return;
    const next = [
      ...addresses,
      {
        label: newLabel.trim() || `Адрес ${addresses.length + 1}`,
        address: newLocation.address,
        lat: newLocation.lat,
        lng: newLocation.lng,
        isDefault: addresses.length === 0,
      },
    ];
    onChange(next);
    setAddingNew(false);
    setNewLabel('');
    setNewLocation(null);
  };

  return (
    <div className="space-y-3">
      {addresses.map((a, i) => (
        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-[var(--muted)] border border-[var(--border)]">
          <button
            type="button"
            onClick={() => handleSetDefault(i)}
            className="mt-0.5 shrink-0"
            aria-label="Сделать основным"
            title="Сделать основным"
          >
            <Star className={`w-4 h-4 ${a.isDefault ? 'fill-[var(--gold)] text-[var(--gold)]' : 'text-[var(--muted-foreground)]'}`} />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">{a.label}{a.isDefault && <span className="ml-2 text-[10px] uppercase text-[var(--gold)]">основной</span>}</p>
            <p className="text-xs text-[var(--muted-foreground)] line-clamp-2">{a.address}</p>
          </div>
          <button type="button" onClick={() => handleDelete(i)} className="shrink-0 text-[var(--muted-foreground)] hover:text-red-400 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}

      {addingNew ? (
        <div className="p-3 rounded-lg bg-[var(--muted)] border border-[var(--border)] space-y-3">
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            type="text"
            placeholder="Название (напр. Дом, Работа)"
            className="w-full px-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors"
          />
          <AddressMapPicker value={newLocation} onChange={setNewLocation} />
          <div className="flex gap-2">
            <button type="button" onClick={handleAddConfirm} disabled={!newLocation?.address}
              className="flex-1 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50" style={{ background: 'var(--gradient)' }}>
              Добавить
            </button>
            <button type="button" onClick={() => { setAddingNew(false); setNewLocation(null); setNewLabel(''); }}
              className="px-4 py-2 rounded-lg text-sm border border-[var(--border)] text-[var(--muted-foreground)]">
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAddingNew(true)}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-dashed border-[var(--border)] text-sm text-[var(--muted-foreground)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Добавить адрес
        </button>
      )}
    </div>
  );
}

function ProfileEditor({ user }) {
  const { updateProfile, logout } = useAuth();
  const { success, error } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    telegram: user.telegram || '',
    addresses: user.addresses?.length ? user.addresses : [],
  });

  const handleLogout = async () => {
    await logout();
    success('Вы вышли из аккаунта');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(form);
      success('Профиль обновлён');
      setEditing(false);
    } catch (err) {
      error(err.message || 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  };

  const defaultAddress = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];

  if (!editing) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl overflow-hidden mb-6"
      >
        <div className="flex items-center gap-4 p-5" style={{ background: 'var(--gradient)' }}>
          <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <User className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold truncate">{user.name}</p>
            <p className="text-white/70 text-xs mt-0.5">{user.phone}</p>
            {defaultAddress && <p className="text-white/60 text-xs mt-0.5 truncate">{defaultAddress.address}</p>}
          </div>
          <button
            onClick={handleLogout}
            className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors shrink-0"
            aria-label="Выйти"
          >
            <LogOut className="w-4 h-4 text-white" />
          </button>
        </div>
        <button
          onClick={() => setEditing(true)}
          className="w-full flex items-center justify-center gap-2 py-3 bg-[var(--card)] border border-t-0 border-[var(--border)] text-sm font-medium hover:bg-[var(--muted)] transition-colors"
        >
          <Pencil className="w-4 h-4" />
          Редактировать профиль
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5 mb-6 space-y-4">
      <h2 className="font-semibold">Редактирование профиля</h2>

      <div>
        <label className="block text-xs text-[var(--muted-foreground)] mb-1.5">Имя</label>
        <input
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          type="text"
          className="w-full px-4 py-2.5 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors"
        />
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] mb-1.5">
          <Lock className="w-3 h-3" /> Телефон (нельзя изменить)
        </label>
        <input
          value={user.phone}
          disabled
          type="text"
          className="w-full px-4 py-2.5 rounded-lg bg-[var(--muted)]/50 border border-[var(--border)] text-sm text-[var(--muted-foreground)] cursor-not-allowed"
        />
      </div>

      <div>
        <label className="block text-xs text-[var(--muted-foreground)] mb-1.5">Email</label>
        <input
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          type="email"
          className="w-full px-4 py-2.5 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs text-[var(--muted-foreground)] mb-1.5">Telegram</label>
        <input
          value={form.telegram}
          onChange={(e) => setForm((f) => ({ ...f, telegram: e.target.value }))}
          type="text"
          className="w-full px-4 py-2.5 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--gold)] transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs text-[var(--muted-foreground)] mb-2">Адреса доставки</label>
        <AddressManager
          addresses={form.addresses}
          onChange={(addresses) => setForm((f) => ({ ...f, addresses }))}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-60"
          style={{ background: 'var(--gradient)' }}
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Сохранить
        </button>
        <button
          onClick={() => setEditing(false)}
          className="px-5 py-2.5 rounded-lg text-sm border border-[var(--border)] text-[var(--muted-foreground)]"
        >
          Отмена
        </button>
      </div>
    </motion.div>
  );
}

export default function ProfilePage() {
  const { lang, setLang } = useLang();
  const { success } = useToast();
  const { wishlist } = useWishlist();
  const { user, loading } = useAuth();

  const menu = [
    { icon: ShoppingBag, label: 'Мои заказы', href: null, badge: 'Скоро' },
    { icon: Heart, label: 'Избранное', href: '/wishlist', count: wishlist.length },
    { icon: HelpCircle, label: 'Вопрос-ответ', href: '/faq' },
    { icon: MessageCircle, label: 'Связаться с нами', href: '/contact' },
  ];

  const handleComingSoon = () => success('Эта функция скоро появится');

  return (
    <div className="min-h-screen bg-[var(--background)] px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--muted-foreground)]" />
          </div>
        ) : user ? (
          <ProfileEditor user={user} />
        ) : (
          <AuthForms />
        )}

        {/* Real, working links */}
        <div className="space-y-2 mb-6">
          {menu.map((item, i) => {
            const Row = (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--gold)]/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-[var(--muted)] flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-[var(--muted-foreground)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{item.label}</p>
                </div>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="text-xs font-semibold text-[var(--gold)] shrink-0">{item.count}</span>
                )}
                {item.badge && (
                  <span className="text-[10px] uppercase tracking-wider text-[var(--muted-foreground)] border border-[var(--border)] rounded-full px-2 py-1 shrink-0">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)] shrink-0" />
              </motion.div>
            );

            return item.href ? (
              <Link key={item.label} href={item.href}>{Row}</Link>
            ) : (
              <button key={item.label} onClick={handleComingSoon} className="w-full text-left">
                {Row}
              </button>
            );
          })}
        </div>

        {/* Language — moved here from the header, Uzum-style */}
        <div className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-[var(--muted-foreground)]" />
            <p className="text-sm font-medium">Язык сайта</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`flex flex-col items-center gap-1 py-3 rounded-lg text-sm border transition-all ${
                  lang === l.code
                    ? 'border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]'
                    : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--gold)]/40'
                }`}
              >
                <span className="text-lg">{l.flag}</span>
                <span className="text-xs">{l.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
