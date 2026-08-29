import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { connectDB } from "../../../../lib/mongodb";
import User from "../../../../models/User";
import { signToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../../../../lib/auth";

function normalizePhone(phone) {
  return (phone || "").replace(/[^\d+]/g, "");
}

export async function POST(request) {
  try {
    const { phone, password } = await request.json();

    if (!phone || !password) {
      return NextResponse.json(
        { error: "Введите телефон и пароль" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ phone: normalizePhone(phone) });
    if (!user) {
      return NextResponse.json(
        { error: "Неверный телефон или пароль" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Неверный телефон или пароль" },
        { status: 401 }
      );
    }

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
    console.error("Login error:", err.name, err.message);

    let clientMessage = "Не удалось войти. Попробуйте ещё раз.";
    if (err.message?.includes("MONGODB_URI") || err.message?.includes("JWT_SECRET")) {
      clientMessage = "Сервер временно недоступен. Попробуйте позже.";
    } else if (err.name === "MongoServerSelectionError" || err.name === "MongooseServerSelectionError") {
      clientMessage = "Не удаётся подключиться к базе данных. Проверьте MONGODB_URI и доступ по IP в MongoDB Atlas.";
    } else if (err.name === "MongoParseError" || err.name === "URIMalformedComponentError") {
      clientMessage = "MONGODB_URI указан неверно — проверьте строку подключения.";
    } else if (err.code === 8000 || err.codeName === "AtlasError" || /bad auth/i.test(err.message || "")) {
      clientMessage = "Неверный логин/пароль в MONGODB_URI — проверьте пользователя базы данных в Atlas.";
    }

    if (process.env.NODE_ENV !== "production") {
      clientMessage += ` [DEV: ${err.name}: ${err.message}]`;
    }

    return NextResponse.json({ error: clientMessage }, { status: 500 });
  }
}
