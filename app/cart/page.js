"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, ChevronDown, Truck } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useCart } from "../../context/CartContext";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import { formatPrice } from "../../lib/utils";
import { calculateShipping } from "../../lib/shipping";
import { useLang } from "../../context/LanguageContext";

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, getCartTotal, clearCart, updateSize } = useCart();
  const { success, error, info } = useToast();
  const { t } = useLang();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const subtotal = getCartTotal();
  const discount = appliedPromo ? subtotal * 0.1 : 0;
  const { cost: shipping, weightKg, free: freeShipping } = calculateShipping(cart, subtotal);
  const total = subtotal - discount + shipping;

  const handleApplyPromo = () => {
    if (promoCode.toLowerCase() === "morve10") {
      setAppliedPromo({ code: "MORVE10", discount: 0.1 });
      success("Промокод применён: скидка 10%");
      setPromoCode("");
    } else {
      error("Неверный промокод");
    }
  };

  const handleRemove = (cartId, title) => {
    removeFromCart(cartId);
    success(`${title} удалён из корзины`);
  };

  const handleCheckout = async () => {
    if (authLoading) return;

    if (!user) {
      info("Чтобы оформить заказ, войдите или зарегистрируйтесь");
      router.push("/profile?checkout=1");
      return;
    }

    setSubmitting(true);
    const customer = {
      name: user.name,
      email: user.email || "",
      phone: user.phone,
      address: (user.addresses?.find((a) => a.isDefault) || user.addresses?.[0])?.address || "",
      telegram: user.telegram || "",
    };

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_ORDERS}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: cart,
          subtotal,
          shipping,
          weightKg,
          total,
          createdAt: new Date().toISOString(),
          status: "new",
        }),
      });
      await fetch('/api/order-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer, items: cart, total, shipping, weightKg }),
      });
      clearCart();
      success("Заказ успешно оформлен! Мы свяжемся с вами в Telegram.");
    } catch (err) {
      error("Ошибка при оформлении заказа");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--background)] pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[var(--muted)] flex items-center justify-center">
              <ShoppingBag className="w-12 h-12 text-[var(--muted-foreground)]" />
            </div>
            <h1 className="text-2xl font-bold mb-4">{t.cart.empty}</h1>
            <p className="text-[var(--muted-foreground)] mb-8">{t.cart.empty_desc}</p>
            <Link href="/products"><Button>{t.cart.start_shopping}</Button></Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-4xl font-bold mb-4">{t.cart.title}</h1>
          <p className="text-[var(--muted-foreground)]">{cart.length} {t.cart.title.toLowerCase()}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item, index) => (
              <motion.div key={item.cartId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-3 sm:gap-6 p-3 sm:p-6 bg-[var(--card)] rounded-2xl border border-[var(--border)]">
                <Link href={`/product/${item.id}`} className="shrink-0">
                  <div className="w-20 h-20 sm:w-32 sm:h-32 md:w-40 md:h-40 rounded-xl overflow-hidden bg-[var(--muted)] flex-shrink-0">
                    <img src={item.images?.[0] || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop"}
                      alt={item.title} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                  </div>
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm text-[var(--gold)] uppercase tracking-wider mb-1">{item.category}</p>
                        <Link href={`/product/${item.id}`}>
                          <h3 className="text-sm sm:text-lg font-semibold hover:text-[var(--gold)] transition-colors line-clamp-2">{item.title}</h3>
                        </Link>
                        {item.sizes?.length > 0 && (
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-sm text-[var(--muted-foreground)]">{t.cart.size}:</span>
                            <div className="relative">
                              <select value={item.size || ""}
                                onChange={(e) => updateSize(item.cartId, e.target.value)}
                                className="text-sm font-medium bg-[var(--muted)] border border-[var(--border)] rounded-lg px-3 py-1 pr-7 appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-[var(--gold)]">
                                {item.sizes.map((s) => <option key={s} value={s}>{s}</option>)}
                              </select>
                              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none text-[var(--muted-foreground)]" />
                            </div>
                          </div>
                        )}
                      </div>
                      <p className="text-sm sm:text-lg font-bold text-[var(--gold)] shrink-0 whitespace-nowrap">{formatPrice(item.price)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 sm:mt-4">
                    <div className="flex items-center border border-[var(--border)] rounded-lg">
                      <button onClick={() => updateQuantity(item.cartId, item.quantity - 1)} className="px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-[var(--muted)] transition-colors">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-3 sm:px-4 py-1.5 sm:py-2 font-medium text-sm sm:text-base">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.cartId, item.quantity + 1)} className="px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-[var(--muted)] transition-colors">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button onClick={() => handleRemove(item.cartId, item.title)} className="p-2 text-[var(--muted-foreground)] hover:text-red-500 transition-colors">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 bg-[var(--card)] rounded-2xl border border-[var(--border)]">
              <h2 className="text-xl font-bold mb-6">
                {t.cart.title}
              </h2>

              <div className="mb-6">
                <p className="text-sm font-medium mb-2">{t.cart.promo_code}</p>
                {appliedPromo ? (
                  <div className="flex items-center justify-between p-3 bg-[var(--gold)]/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[var(--gold)]" />
                      <span className="font-medium">{appliedPromo.code}</span>
                    </div>
                    <button onClick={() => setAppliedPromo(null)} className="text-sm text-red-500 hover:underline">{t.cart.remove}</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder={t.cart.enter_code} />
                    <Button onClick={handleApplyPromo}>{t.cart.apply}</Button>
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-[var(--border)] pt-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">{t.cart.subtotal}</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-500">
                    <span>{t.cart.discount}</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" />
                    {t.cart.shipping}
                  </span>
                  <span>{freeShipping ? t.cart.free : formatPrice(shipping)}</span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Карго-доставка из Китая: ~{weightKg} кг по 6$/кг
                  {!freeShipping && ` · ${t.cart.free_shipping}`}
                </p>
                <div className="flex justify-between pt-3 border-t border-[var(--border)]">
                  <span className="font-bold text-lg">{t.cart.total}</span>
                  <span className="font-bold text-lg text-[var(--gold)]">{formatPrice(total)}</span>
                </div>
              </div>

              {!authLoading && !user && (
                <div className="mb-4 p-3 rounded-lg bg-[var(--gold)]/10 border border-[var(--gold)]/30 text-sm text-[var(--muted-foreground)]">
                  Для оформления заказа нужно войти или зарегистрироваться — так мы сможем связаться с вами и доставить заказ.
                </div>
              )}

              <Button type="button" onClick={handleCheckout} disabled={submitting} className="w-full" size="lg">
                {submitting ? "Оформляем..." : t.cart.checkout}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}