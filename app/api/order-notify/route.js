import { NextResponse } from "next/server";

export async function POST(request) {
  const { customer, items, total, shipping, weightKg } = await request.json();

  const itemsList = items.map(item =>
    `• ${item.title} (${item.size || '—'}) x${item.quantity} — ${item.price * item.quantity} сум`
  ).join('\n');

  const message = `🛍 Новый заказ на MORVE!\n\n👤 Имя: ${customer.name}\n📧 Email: ${customer.email || '—'}\n📞 Телефон: ${customer.phone}\n🏠 Адрес: ${customer.address || '—'}\n✈️ Telegram: ${customer.telegram || '—'}\n\n📦 Товары:\n${itemsList}\n\n⚖️ Вес: ~${weightKg ?? '—'} кг\n🚚 Доставка: ${shipping ? shipping + ' сум' : 'бесплатно'}\n💰 Итого: ${total} сум\n🕐 ${new Date().toLocaleString('ru-RU')}`;

  try {
    await fetch(`https://api.telegram.org/bot${process.env.TG_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: process.env.TG_CHAT_ID,
        text: message,
      }),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}