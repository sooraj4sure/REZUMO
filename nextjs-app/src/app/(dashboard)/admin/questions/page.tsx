import connectDB from "@/lib/db";
import Question from "@/models/Question";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

export default async function AdminQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    section?: string;
    difficulty?: string;
  }>;
}) {
  const { page: pageParam, section, difficulty } = await searchParams;
  await connectDB();
  const page = parseInt(pageParam ?? "1");
  const limit = 20;
  const query: any = {};
  if (section) query.section = section;
  if (difficulty) query.difficulty = difficulty;
  const [questions, total] = await Promise.all([
    Question.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Question.countDocuments(query),
  ]);
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Question Bank ({total})
        </h1>
        <div className="flex gap-2">
          <Link
            href="/admin/questions/import"
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Bulk Import CSV
          </Link>
          <Link
            href="/admin/questions/new"
            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Add Question
          </Link>
        </div>
      </div>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {["Section", "Topic", "Difficulty", "Question", "Usage"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left py-2 px-3 text-xs text-gray-500 font-medium"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {questions.map((q: any) => (
                <tr
                  key={q._id.toString()}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-3 px-3">
                    <Badge variant="blue">{q.section}</Badge>
                  </td>
                  <td className="py-3 px-3 text-gray-600">{q.topic}</td>
                  <td className="py-3 px-3">
                    <Badge
                      variant={
                        q.difficulty === "Easy"
                          ? "green"
                          : q.difficulty === "Medium"
                            ? "amber"
                            : "red"
                      }
                    >
                      {q.difficulty}
                    </Badge>
                  </td>
                  <td className="py-3 px-3 text-gray-700 max-w-xs truncate">
                    {q.question}
                  </td>
                  <td className="py-3 px-3 text-gray-500">{q.usageCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
