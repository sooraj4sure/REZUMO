import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Recommendation from "@/models/Recommendation";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { fmtSalary } from "@/lib/utils";

export default async function RecommendationsPage() {
  const session = await getServerSession(authOptions);
  await connectDB();
  const rec = await Recommendation.findOne({ userId: (session?.user as any)?.id }).sort({ createdAt: -1 }).lean() as any;
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Job Recommendations</h1>
      {!rec ? (
        <Card><p className="text-gray-500 text-sm">No recommendations yet. Upload a resume first.</p></Card>
      ) : (
        <div className="space-y-4">
          {rec.topJobs?.map((job: any, i: number) => (
            <Card key={i}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{job.title}</h3>
                  <p className="text-sm text-gray-500">{job.company} · {job.location} · {job.workType}</p>
                  <p className="text-sm text-blue-600 mt-1">{fmtSalary(job.salaryMin, job.salaryMax)}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">{job.matchScore}%</div>
                  <div className="text-xs text-gray-500">match</div>
                </div>
              </div>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{ width: `${job.matchScore}%` }} /></div>
              <div className="mt-3 flex flex-wrap gap-1">
                {job.skillGap?.present?.map((s: string) => <Badge key={s} variant="green">{s}</Badge>)}
                {job.skillGap?.missing?.map((s: string) => <Badge key={s} variant="red">{s}</Badge>)}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
