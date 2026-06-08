import connectDB from "@/lib/db";
import User from "@/models/User";
import Resume from "@/models/Resume";
import AssessmentResult from "@/models/AssessmentResult";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { notFound } from "next/navigation";

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();
  const user = (await User.findById(id)
    .select("-passwordHash -verifyToken -resetToken")
    .lean()) as any;
  if (!user) notFound();
  const [resumes, results] = await Promise.all([
    Resume.find({ userId: id }).sort({ createdAt: -1 }).lean(),
    AssessmentResult.find({ userId: id }).sort({ createdAt: -1 }).lean(),
  ]);
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
      <div className="flex gap-2">
        <Badge variant={user.role === "admin" ? "amber" : "blue"}>
          {user.role}
        </Badge>
        <Badge variant={user.isSuspended ? "red" : "green"}>
          {user.isSuspended ? "Suspended" : "Active"}
        </Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardTitle>Contact</CardTitle>
          <p className="text-sm text-gray-700">{user.email}</p>
          <p className="text-sm text-gray-500">
            Joined: {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </Card>
        <Card>
          <CardTitle>Stats</CardTitle>
          <p className="text-sm text-gray-700">Resumes: {resumes.length}</p>
          <p className="text-sm text-gray-700">Assessments: {results.length}</p>
          <p className="text-sm text-gray-700">
            Avg ATS:{" "}
            {resumes.length
              ? Math.round(
                  (resumes as any[]).reduce(
                    (a, r) => a + (r.atsScore || 0),
                    0,
                  ) / resumes.length,
                )
              : 0}
          </p>
        </Card>
      </div>
      <Card>
        <CardTitle>Resumes</CardTitle>
        <div className="space-y-2">
          {(resumes as any[]).map((r) => (
            <div
              key={r._id.toString()}
              className="flex justify-between p-3 bg-gray-50 rounded text-sm"
            >
              <span className="text-gray-700">{r.fileName}</span>
              <span className="text-gray-500">ATS: {r.atsScore}/100</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
