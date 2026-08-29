import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/mongodb";
import User from "../../../../models/User";

export async function GET() {
  try {
    await connectDB();
    const users = await User.find().select("name phone email addresses telegram createdAt").sort({ createdAt: -1 });

    return NextResponse.json({
      users: users.map((u) => {
        const defaultAddress = u.addresses?.find((a) => a.isDefault) || u.addresses?.[0];
        return {
          id: u._id.toString(),
          name: u.name,
          phone: u.phone,
          email: u.email,
          address: defaultAddress?.address || null,
          addressCount: u.addresses?.length || 0,
          addresses: u.addresses || [],
          telegram: u.telegram,
          createdAt: u.createdAt,
        };
      }),
    });
  } catch (err) {
    console.error("Admin fetch users error:", err);
    return NextResponse.json({ users: [], error: "Не удалось загрузить пользователей" }, { status: 500 });
  }
}
