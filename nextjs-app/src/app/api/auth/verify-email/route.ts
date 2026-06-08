import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.json({ error: "No token" }, { status: 400 });
  await connectDB();
  const user = await User.findOne({ verifyToken: token, verifyTokenExpiry: { $gt: new Date() } });
  if (!user) return NextResponse.json({ error: "Token expired" }, { status: 400 });
  user.isVerified = true;
  user.verifyToken = null;
  user.verifyTokenExpiry = null;
  await user.save();
  return NextResponse.redirect(new URL("/login?verified=true", req.url));
}
