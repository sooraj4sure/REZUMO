import { requireAdmin } from "@/lib/adminGuard";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Resume from "@/models/Resume";
import AssessmentResult from "@/models/AssessmentResult";
import { Card } from "@/components/ui/Card";

export default async function AdminDashboard() {
  await requireAdmin();
  await connectDB();
  const [totalUsers, totalResumes, totalAssessments] = await Promise.all([
    User.countDocuments(), Resume.countDocuments(), AssessmentResult.countDocuments(),
  ]);
  const stats = [["Total Users", totalUsers, "bg-blue-50 text-blue-700"], ["Total Resumes", totalResumes, "bg-green-50 text-green-700"], ["Assessments Taken", totalAssessments, "bg-purple-50 text-purple-700"]];
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map(([label, val, cls]) => (
          <Card key={label as string}><div className={`text-3xl font-bold ${(cls as string).split(" ")[1]}`}>{val}</div><div className="text-sm text-gray-500 mt-1">{label}</div></Card>
        ))}
      </div>
    </div>
  );
}
