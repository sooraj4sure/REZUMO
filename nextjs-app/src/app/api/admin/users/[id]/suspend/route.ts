import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { logAudit } from "@/lib/audit";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireAdmin(req);
  if (guard) return guard;
  await connectDB();
  const user = await User.findById(params.id);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  user.isSuspended = !user.isSuspended;
  await user.save();
  const session = await getServerSession(authOptions);
  await logAudit({ adminId: (session!.user as any).id, action: user.isSuspended ? "SUSPEND_USER" : "UNSUSPEND_USER", target: params.id, meta: { email: user.email } });
  return NextResponse.json({ isSuspended: user.isSuspended, message: user.isSuspended ? "User suspended" : "User reactivated" });
}
