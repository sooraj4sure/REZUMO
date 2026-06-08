import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Assessment from "@/models/Assessment";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { answers, timeTakenSec } = await req.json();

  await connectDB();
  const assessment = await Assessment.findOne({
    _id: id,
    userId: (session.user as any).id,
    status: { $in: ["pending", "in-progress"] },
  });
  if (!assessment)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  await Assessment.findByIdAndUpdate(id, {
    answers,
    timeTakenSec,
    status: "submitted",
    submittedAt: new Date(),
  });

  // Forward cookie so evaluate route has session
  const cookie = req.headers.get("cookie") ?? "";
  await fetch(`${process.env.NEXTAUTH_URL}/api/assessment/${id}/evaluate`, {
    method: "POST",
    headers: { cookie },
  });

  return NextResponse.json({ message: "Submitted", assessmentId: id });
}
