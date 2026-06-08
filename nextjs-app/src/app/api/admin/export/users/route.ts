import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Resume from "@/models/Resume";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (guard) return guard;
  await connectDB();
  const users = await User.find({}).select("-passwordHash -verifyToken -resetToken").lean();
  const resumeStats = await Resume.aggregate([{ $group: { _id: "$userId", count: { $sum: 1 }, avgATS: { $avg: "$atsScore" } } }]);
  const statsMap = Object.fromEntries(resumeStats.map(s => [s._id.toString(), { count: s.count, avgATS: Math.round(s.avgATS ?? 0) }]));
  const header = "id,name,email,role,verified,suspended,resumeCount,avgATS,createdAt";
  const lines = users.map(u => { const s = statsMap[u._id.toString()] ?? { count: 0, avgATS: 0 }; return [u._id, u.name, u.email, u.role, u.isVerified, (u as any).isSuspended ?? false, s.count, s.avgATS, new Date((u as any).createdAt).toISOString()].join(","); });
  const csv = [header, ...lines].join("\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=\"users.csv\"" } });
}
