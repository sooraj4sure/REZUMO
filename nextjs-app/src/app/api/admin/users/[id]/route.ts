import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Resume from "@/models/Resume";
import Assessment from "@/models/Assessment";
import AssessmentResult from "@/models/AssessmentResult";
import Recommendation from "@/models/Recommendation";
import { logAudit } from "@/lib/audit";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireAdmin(req);
  if (guard) return guard;
  await connectDB();
  await Promise.all([
    User.findByIdAndDelete(params.id),
    Resume.deleteMany({ userId: params.id }),
    Assessment.deleteMany({ userId: params.id }),
    AssessmentResult.deleteMany({ userId: params.id }),
    Recommendation.deleteMany({ userId: params.id }),
  ]);
  const session = await getServerSession(authOptions);
  await logAudit({ adminId: (session!.user as any).id, action: "DELETE_USER", target: params.id });
  return NextResponse.json({ message: "User deleted" });
}
