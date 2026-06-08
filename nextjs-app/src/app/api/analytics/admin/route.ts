import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Resume from "@/models/Resume";
import AssessmentResult from "@/models/AssessmentResult";
import Recommendation from "@/models/Recommendation";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (guard) return guard;
  await connectDB();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [userGrowth, topSkills, scoreDist, topRoles, totalUsers, totalResumes, totalAssessments] = await Promise.all([
    User.aggregate([{ $match: { createdAt: { $gte: thirtyDaysAgo } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Resume.aggregate([{ $project: { skills: "$parsedData.skills.all" } }, { $unwind: "$skills" }, { $group: { _id: "$skills", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 15 }]),
    AssessmentResult.aggregate([{ $bucket: { groupBy: "$percentage", boundaries: [0, 20, 40, 60, 80, 101], default: "Other", output: { count: { $sum: 1 } } } }]),
    Recommendation.aggregate([{ $unwind: "$topJobs" }, { $group: { _id: "$topJobs.title", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
    User.countDocuments(),
    Resume.countDocuments(),
    AssessmentResult.countDocuments(),
  ]);
  return NextResponse.json({ userGrowth, topSkills, scoreDist, topRoles, stats: { totalUsers, totalResumes, totalAssessments } });
}
