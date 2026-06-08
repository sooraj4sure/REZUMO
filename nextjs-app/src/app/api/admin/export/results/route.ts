import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import connectDB from "@/lib/db";
import AssessmentResult from "@/models/AssessmentResult";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (guard) return guard;
  await connectDB();
  const results = await AssessmentResult.find({}).lean();
  const header = "assessmentId,userId,totalQ,correct,wrong,skipped,percentage,accuracy,grade,timeTakenSec,createdAt";
  const lines = results.map((r: any) => [r.assessmentId, r.userId, r.totalQ, r.correct, r.wrong, r.skipped, r.percentage, r.accuracy, r.grade, r.timeTakenSec, new Date(r.createdAt).toISOString()].join(","));
  return new NextResponse([header, ...lines].join("\n"), { headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="results.csv"' } });
}
