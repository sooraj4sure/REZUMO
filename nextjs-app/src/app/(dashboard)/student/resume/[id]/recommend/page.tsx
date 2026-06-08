import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function RecommendPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  await connectDB();

  const resume = (await Resume.findOne({
    _id: id,
    userId: (session?.user as any)?.id,
  }).lean()) as any;
  if (!resume) notFound();

  const allSkills: string[] = resume.parsedData?.skills?.all ?? [];
  const rawText: string = resume.parsedData?.raw_text ?? "";

  const res = await fetch(`${process.env.PYTHON_API_URL}/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_text: rawText, skills: allSkills, top_n: 5 }),
  });
  const recommendations = await res.json();

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Job Recommendations
        </h1>
        <Link
          href={`/student/resume/${id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Resume
        </Link>
      </div>
      <p className="text-sm text-gray-500">
        Top job matches based on your resume skills
      </p>
      <div className="space-y-4">
        {recommendations.map((job: any) => (
          <Card key={job.jobId}>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1 flex-1">
                <h2 className="text-lg font-semibold text-gray-900">
                  {job.title}
                </h2>
                <p className="text-sm text-gray-600">
                  {job.company} · {job.location}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {job.skillGap?.present?.map((s: string) => (
                    <Badge key={s} variant="green">
                      {s}
                    </Badge>
                  ))}
                  {job.skillGap?.missing?.map((s: string) => (
                    <Badge key={s} variant="red">
                      {s}
                    </Badge>
                  ))}
                </div>
                {job.skillGap?.missing?.length > 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    Red badges = skills to learn
                  </p>
                )}
              </div>
              <div className="text-center shrink-0">
                <div className="text-2xl font-bold text-blue-600">
                  {job.matchScore?.toFixed(0)}%
                </div>
                <div className="text-xs text-gray-500">Match</div>
                <Badge variant="blue">{job.workType}</Badge>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
