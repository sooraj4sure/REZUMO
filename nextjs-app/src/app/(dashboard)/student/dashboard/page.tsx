import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Card, CardTitle } from "@/components/ui/Card";
import Link from "next/link";

export default async function StudentDashboard() {
  const session = await getServerSession(authOptions);
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {session?.user?.name}</h1>
        <p className="text-gray-500 text-sm mt-1">Your AI-powered career dashboard</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardTitle>Upload Resume</CardTitle>
          <p className="text-sm text-gray-500 mb-4">Upload your resume to get ATS score and job recommendations.</p>
          <Link href="/student/resume" className="inline-block px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition">Upload Now</Link>
        </Card>
        <Card>
          <CardTitle>Take Assessment</CardTitle>
          <p className="text-sm text-gray-500 mb-4">Start an adaptive MCQ assessment based on your skills.</p>
          <Link href="/student/assessment" className="inline-block px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition">Start Quiz</Link>
        </Card>
        <Card>
          <CardTitle>Job Matches</CardTitle>
          <p className="text-sm text-gray-500 mb-4">See job roles that match your skills and experience.</p>
          <Link href="/student/recommendations" className="inline-block px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition">View Matches</Link>
        </Card>
      </div>
    </div>
  );
}
