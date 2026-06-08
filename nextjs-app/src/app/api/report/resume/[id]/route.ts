import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import { format } from "date-fns";
import { generateResumePdf } from "@/lib/pdf/generateResumePdf";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  await connectDB();
  const resume = (await Resume.findOne({
    _id: id,
    userId: (session.user as any).id,
  }).lean()) as any;
  if (!resume)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  const pdfBuffer = await generateResumePdf({
    candidate: {
      name: resume.parsedData?.name ?? "Candidate",
      email: resume.parsedData?.email ?? "",
      linkedin: resume.parsedData?.linkedin ?? "",
      github: resume.parsedData?.github ?? "",
    },
    skills: resume.parsedData?.skills ?? {},
    atsResult: resume.atsFeedback ?? {
      total: 0,
      breakdown: {},
      tips: [],
      missing_skills: [],
      grade: "",
    },
    generatedAt: format(new Date(), "PPP"),
  });

  return new NextResponse(pdfBuffer as any, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="resume-report-${id}.pdf"`,
    },
  });
}
