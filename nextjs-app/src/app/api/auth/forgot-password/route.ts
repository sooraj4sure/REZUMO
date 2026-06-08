import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { sendResetEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  await connectDB();
  const user = await User.findOne({ email });
  if (!user) return NextResponse.json({ message: "If that email exists, a reset link has been sent." });
  const token = crypto.randomBytes(32).toString("hex");
  user.resetToken = token;
  user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();
  await sendResetEmail(email, token);
  return NextResponse.json({ message: "Reset email sent." });
}
