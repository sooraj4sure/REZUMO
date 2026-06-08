import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import { ATSScoreCard } from "@/components/resume/ATSScoreCard";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ResumeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // ✅ destructured
  const session = await getServerSession(authOptions);
  await connectDB();
  const resume = (await Resume.findOne({
    _id: id,
    userId: (session?.user as any)?.id,
  }).lean()) as any; // ✅ use id
  if (!resume) notFound();
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{resume.fileName}</h1>
        <div className="flex gap-2">
          <a
            href={`/api/report/resume/${id}`}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            ⬇ Download Report
          </a>
          <Link
            href={`/student/resume/${id}/recommend`}
            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Find Jobs
          </Link>
        </div>
      </div>
      {resume.atsFeedback && <ATSScoreCard ats={resume.atsFeedback} />}
      <Card>
        <CardTitle>Detected Skills</CardTitle>
        <div className="space-y-3">
          {Object.entries(resume.parsedData?.skills ?? {})
            .filter(([k]) => k !== "all")
            .map(
              ([cat, skills]: any) =>
                skills.length > 0 && (
                  <div key={cat}>
                    <p className="text-xs text-gray-500 uppercase mb-1">
                      {cat}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {skills.map((s: string) => (
                        <Badge key={s} variant="blue">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ),
            )}
        </div>
      </Card>
      <form action={`/api/assessment/generate`} method="post">
        <input type="hidden" name="resumeId" value={id} />
        <Link
          href={`/student/assessment?resumeId=${id}`}
          className="inline-block px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition"
        >
          Start Assessment Based on This Resume
        </Link>
      </form>
    </div>
  );
}
