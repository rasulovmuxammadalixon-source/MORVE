import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price) {
  const amount = new Intl.NumberFormat('ru-RU').format(Math.round(price || 0));
  return `${amount} сум`;
}

export const NEW_BADGE_DAYS = 10;

export function isProductNew(product) {
  if (!product?.isNew || !product?.createdAt) return false;
  const diffDays = (Date.now() - new Date(product.createdAt).getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= NEW_BADGE_DAYS;
}

export function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function truncate(str, length) {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}
