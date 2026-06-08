import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  const { token, password } = await req.json();
  if (!token || !password) return NextResponse.json({ error: "Invalid" }, { status: 400 });
  await connectDB();
  const user = await User.findOne({ resetToken: token, resetTokenExpiry: { $gt: new Date() } });
  if (!user) return NextResponse.json({ error: "Token expired or invalid" }, { status: 400 });
  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetToken = null;
  user.resetTokenExpiry = null;
  await user.save();
  return NextResponse.json({ message: "Password reset successful." });
}
