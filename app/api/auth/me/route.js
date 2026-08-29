import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "../../../../lib/mongodb";
import User from "../../../../models/User";
import { verifyToken, SESSION_COOKIE } from "../../../../lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) {
      return NextResponse.json({ user: null });
    }

    const payload = verifyToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ user: null });
    }

    await connectDB();
    const user = await User.findById(payload.userId).select("name phone email telegram addresses");

    if (!user) {
      return NextResponse.json({ user: null });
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
    console.error("Session check error:", err);
    return NextResponse.json({ user: null });
  }
}
