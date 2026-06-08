import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import AssessmentResult from "@/models/AssessmentResult";
import Recommendation from "@/models/Recommendation";
import mongoose from "mongoose";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const uid = new mongoose.Types.ObjectId((session.user as any).id);
  const [atsTrend, interviewTrend, latestResult, latestRec, resumeCount, assessmentCount] = await Promise.all([
    Resume.find({ userId: uid }).select("atsScore createdAt").sort({ createdAt: 1 }).lean(),
    AssessmentResult.find({ userId: uid }).select("percentage grade createdAt").sort({ createdAt: 1 }).lean(),
    AssessmentResult.findOne({ userId: uid }).sort({ createdAt: -1 }).lean(),
    Recommendation.findOne({ userId: uid }).sort({ createdAt: -1 }).lean(),
    Resume.countDocuments({ userId: uid }),
    AssessmentResult.countDocuments({ userId: uid }),
  ]);
  const radarData = latestResult ? Object.entries((latestResult as any).sectionScores ?? {}).map(([section, val]: [string, any]) => ({ section: section.replace(" Engineer", ""), score: val.pct })) : [];
  const jobMatchData = ((latestRec as any)?.topJobs ?? []).map((j: any) => ({ title: j.title.split(" ")[0], match: j.matchScore }));
  const latestATS = (atsTrend as any[]).at(-1)?.atsScore ?? 0;
  const latestInterview = (interviewTrend as any[]).at(-1)?.percentage ?? 0;
  const bestMatch = Math.max(0, ...((latestRec as any)?.topJobs ?? []).map((j: any) => j.matchScore));
  return NextResponse.json({
    atsTrend: (atsTrend as any[]).map(r => ({ date: r.createdAt, score: r.atsScore })),
    interviewTrend: (interviewTrend as any[]).map(r => ({ date: r.createdAt, pct: r.percentage })),
    radarData, jobMatchData,
    stats: { resumeCount, assessmentCount, latestATS, latestInterview, bestMatch },
  });
}
