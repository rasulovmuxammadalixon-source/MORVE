import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { connectDB } from "../../../../lib/mongodb";
import User from "../../../../models/User";
import { signToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../../../../lib/auth";
import { normalizePhone, normalizeEmail, telegramMatch } from "../../../../lib/userMatch";

export async function POST(request) {
  try {
    const { name, phone, email, address, addressLat, addressLng, telegram, password } = await request.json();

    if (!name || !phone || !password) {
      return NextResponse.json(
        { error: "Заполните имя, телефон и пароль" },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Пароль должен быть не короче 6 символов" },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePhone(phone);
    const normalizedEmail = normalizeEmail(email);
    const tgMatch = telegramMatch(telegram);

    await connectDB();

    const existingByPhone = await User.findOne({ phone: normalizedPhone });
    if (existingByPhone) {
      return NextResponse.json(
        { error: "Пользователь с таким номером телефона уже зарегистрирован" },
        { status: 409 }
      );
    }

    if (normalizedEmail) {
      const existingByEmail = await User.findOne({ email: normalizedEmail });
      if (existingByEmail) {
        return NextResponse.json(
          { error: "Пользователь с таким email уже зарегистрирован" },
          { status: 409 }
        );
      }
    }

    if (tgMatch) {
      const existingByTelegram = await User.findOne({ telegram: tgMatch });
      if (existingByTelegram) {
        return NextResponse.json(
          { error: "Пользователь с таким Telegram уже зарегистрирован" },
          { status: 409 }
        );
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const addresses = [];
    if (address && typeof addressLat === "number" && typeof addressLng === "number") {
      addresses.push({ label: "Основной адрес", address, lat: addressLat, lng: addressLng, isDefault: true });
    }

    const user = await User.create({
      name,
      phone: normalizedPhone,
      email: normalizedEmail,
      telegram: telegram || null,
      addresses,
      passwordHash,
    });

    const token = signToken({ userId: user._id.toString() });
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE,
      path: "/",
    });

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
    console.error("Register error:", err.name, err.message);

    let clientMessage = "Не удалось зарегистрироваться. Попробуйте ещё раз.";
    if (err.message?.includes("MONGODB_URI") || err.message?.includes("JWT_SECRET")) {
      clientMessage = "Сервер временно недоступен. Попробуйте позже.";
    } else if (err.name === "MongoServerSelectionError" || err.name === "MongooseServerSelectionError") {
      clientMessage = "Не удаётся подключиться к базе данных. Проверьте MONGODB_URI и доступ по IP в MongoDB Atlas.";
    } else if (err.name === "MongoParseError" || err.name === "URIMalformedComponentError") {
      clientMessage = "MONGODB_URI указан неверно — проверьте строку подключения.";
    } else if (err.code === 8000 || err.codeName === "AtlasError" || /bad auth/i.test(err.message || "")) {
      clientMessage = "Неверный логин/пароль в MONGODB_URI — проверьте пользователя базы данных в Atlas.";
    } else if (err.code === 11000) {
      clientMessage = "Пользователь с таким телефоном уже зарегистрирован";
    } else if (err.name === "ValidationError") {
      clientMessage = "Проверьте, что все обязательные поля заполнены корректно.";
    }

    // В dev-режиме показываем настоящую ошибку прямо в тосте, чтобы не нужно было лезть в терминал.
    if (process.env.NODE_ENV !== "production") {
      clientMessage += ` [DEV: ${err.name}: ${err.message}]`;
    }

    return NextResponse.json({ error: clientMessage }, { status: 500 });
  }
}
