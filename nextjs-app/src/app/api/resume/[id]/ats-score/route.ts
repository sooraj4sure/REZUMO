import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";

export async function POST(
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

  const res = await fetch(`${process.env.PYTHON_API_URL}/ats-score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(resume.parsedData),
  });
  const atsResult = await res.json();

  await Resume.findByIdAndUpdate(id, {
    atsScore: atsResult.total,
    atsFeedback: atsResult,
    status: "scored",
  });
  return NextResponse.json(atsResult);
}
