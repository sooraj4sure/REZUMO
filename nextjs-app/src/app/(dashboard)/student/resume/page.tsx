import { ResumeUpload } from "@/components/resume/ResumeUpload";
import { Card, CardTitle } from "@/components/ui/Card";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import Link from "next/link";

export default async function ResumePage() {
  const session = await getServerSession(authOptions);
  await connectDB();
  const resumes = await Resume.find({ userId: (session?.user as any)?.id }).sort({ createdAt: -1 }).lean();
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Resumes</h1>
      <Card>
        <CardTitle>Upload New Resume</CardTitle>
        <ResumeUpload />
      </Card>
      {resumes.length > 0 && (
        <Card>
          <CardTitle>Previous Uploads</CardTitle>
          <div className="space-y-3">
            {resumes.map((r: any) => (
              <div key={r._id.toString()} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{r.fileName}</p>
                  <p className="text-xs text-gray-500">ATS Score: {r.atsScore}/100 · {r.status}</p>
                </div>
                <Link href={`/student/resume/${r._id}`} className="text-xs text-blue-600 hover:underline">View Details</Link>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
