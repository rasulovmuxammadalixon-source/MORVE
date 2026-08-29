import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "../../../../lib/mongodb";
import User from "../../../../models/User";
import { verifyToken, SESSION_COOKIE } from "../../../../lib/auth";
import { normalizeEmail, telegramMatch } from "../../../../lib/userMatch";

async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload?.userId) return null;
  return payload.userId;
}

export async function PATCH(request) {
  try {
    const userId = await getSessionUser();
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { name, email, telegram, addresses } = await request.json();
    // Телефон намеренно не принимается — он неизменяем, всё в системе завязано на него.

    if (name !== undefined && !name.trim()) {
      return NextResponse.json({ error: "Имя не может быть пустым" }, { status: 400 });
    }

    if (addresses !== undefined) {
      if (!Array.isArray(addresses) || addresses.length === 0) {
        return NextResponse.json({ error: "Нужен хотя бы один адрес доставки" }, { status: 400 });
      }
      for (const a of addresses) {
        if (!a.address || typeof a.lat !== "number" || typeof a.lng !== "number") {
          return NextResponse.json({ error: "Некорректные данные адреса" }, { status: 400 });
        }
      }
    }

    await connectDB();

    const normalizedEmail = email !== undefined ? normalizeEmail(email) : undefined;
    if (normalizedEmail) {
      const existingByEmail = await User.findOne({ email: normalizedEmail, _id: { $ne: userId } });
      if (existingByEmail) {
        return NextResponse.json({ error: "Этот email уже используется другим аккаунтом" }, { status: 409 });
      }
    }

    if (telegram !== undefined) {
      const tgMatch = telegramMatch(telegram);
      if (tgMatch) {
        const existingByTelegram = await User.findOne({ telegram: tgMatch, _id: { $ne: userId } });
        if (existingByTelegram) {
          return NextResponse.json({ error: "Этот Telegram уже используется другим аккаунтом" }, { status: 409 });
        }
      }
    }

    const update = {};
    if (name !== undefined) update.name = name.trim();
    if (email !== undefined) update.email = normalizedEmail;
    if (telegram !== undefined) update.telegram = telegram || null;
    if (addresses !== undefined) {
      // Гарантируем, что ровно один адрес помечен как основной.
      const hasDefault = addresses.some((a) => a.isDefault);
      update.addresses = addresses.map((a, i) => ({
        label: a.label || `Адрес ${i + 1}`,
        address: a.address,
        lat: a.lat,
        lng: a.lng,
        isDefault: hasDefault ? !!a.isDefault : i === 0,
      }));
    }

    const user = await User.findByIdAndUpdate(userId, update, { new: true, runValidators: true })
      .select("name phone email telegram addresses");

    if (!user) {
      return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        email: user.email,
        telegram: user.telegram,
        addresses: user.addresses,
      },
    });
  } catch (err) {
    console.error("Profile update error:", err.name, err.message);
    let clientMessage = "Не удалось сохранить изменения. Попробуйте ещё раз.";
    if (process.env.NODE_ENV !== "production") {
      clientMessage += ` [DEV: ${err.name}: ${err.message}]`;
    }
    return NextResponse.json({ error: clientMessage }, { status: 500 });
  }
}
