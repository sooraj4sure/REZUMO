import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { RegisterSchema } from "@/schemas/auth.schema";
import { sendVerificationEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 },
      );
    await connectDB();
    const exists = await User.findOne({ email: parsed.data.email });
    if (exists)
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 },
      );
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const verifyToken = crypto.randomBytes(32).toString("hex");
    await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: parsed.data.role,
      verifyToken,
      verifyTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await sendVerificationEmail(parsed.data.email, verifyToken);
    return NextResponse.json(
      { message: "Registered. Check email to verify." },
      { status: 201 },
    );
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
