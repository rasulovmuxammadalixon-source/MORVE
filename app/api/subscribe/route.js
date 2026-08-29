import { NextResponse } from "next/server";

export async function POST(request) {
  const { email } = await request.json();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  try {
    // Проверяем — уже подписан?
    const existing = await fetch(`${process.env.NEXT_PUBLIC_SUBSCRIBERS_API}?email=${email}`);
    const list = await existing.json();
    if (Array.isArray(list) && list.length > 0) {
      return NextResponse.json({ error: "Already subscribed" }, { status: 409 });
    }

    // Сохраняем в MockAPI
    await fetch(process.env.NEXT_PUBLIC_SUBSCRIBERS_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, createdAt: new Date().toISOString() }),
    });

    // Отправляем уведомление в Telegram
    await fetch(`https://api.telegram.org/bot${process.env.TG_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: process.env.TG_CHAT_ID,
        text: `⚡ Новый подписчик!\n\n📧 Email: ${email}\n🕐 ${new Date().toLocaleString("ru-RU")}`,
        parse_mode: "HTML",
      }),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}