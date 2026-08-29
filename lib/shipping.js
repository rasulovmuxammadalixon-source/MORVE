// Доставка считается через карго из Китая: они берут деньги за вес, а не за штуку.
// Обновляй эти 2 константы по мере изменения тарифа карго / курса доллара.
export const CARGO_PRICE_PER_KG_USD = 6;
export const USD_TO_UZS = 12000; // ориентировочный курс на июль 2026 — обнови при необходимости

// Средний вес товара, если для конкретной позиции вес не указан в админке.
export const DEFAULT_ITEM_WEIGHT_KG = 0.35;

// Ниже этой суммы бесплатная доставка не действует (совпадает с порогом на странице корзины).
export const FREE_SHIPPING_THRESHOLD = 500000;

/**
 * Считает вес и стоимость доставки для содержимого корзины.
 * @param {Array} cart - элементы корзины, у каждого может быть item.weight (кг)
 * @param {number} subtotal - сумма заказа в сумах (для проверки бесплатной доставки)
 */
export function calculateShipping(cart, subtotal) {
  const totalWeightKg = cart.reduce((sum, item) => {
    const weight = typeof item.weight === "number" && item.weight > 0 ? item.weight : DEFAULT_ITEM_WEIGHT_KG;
    return sum + weight * (item.quantity || 1);
  }, 0);

  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return { cost: 0, weightKg: Math.round(totalWeightKg * 100) / 100, free: true };
  }

  const rawCost = totalWeightKg * CARGO_PRICE_PER_KG_USD * USD_TO_UZS;
  // округляем вверх до ближайшей 1000 сум, чтобы не уйти в минус на копейках
  const cost = Math.ceil(rawCost / 1000) * 1000;

  return { cost, weightKg: Math.round(totalWeightKg * 100) / 100, free: false };
}
