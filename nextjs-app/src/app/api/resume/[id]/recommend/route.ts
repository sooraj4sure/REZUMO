import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import Recommendation from "@/models/Recommendation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  await connectDB();
  const resume = await Resume.findOne({
    _id: id,
    userId: (session.user as any).id,
  });
  if (!resume)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  const allSkills: string[] = resume.parsedData?.skills?.all ?? [];
  const rawText: string = resume.parsedData?.raw_text ?? "";

  const res = await fetch(`${process.env.PYTHON_API_URL}/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_text: rawText, skills: allSkills, top_n: 5 }),
  });
  const recommendations = await res.json();

  const doc = await Recommendation.findOneAndUpdate(
    { userId: (session.user as any).id, resumeId: id },
    { topJobs: recommendations, generatedAt: new Date() },
    { upsert: true, new: true },
  );

  return NextResponse.json({ recommendations, docId: doc._id });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return GET(req, { params });
}
