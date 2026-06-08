import connectDB from "@/lib/db";
import AssessmentResult from "@/models/AssessmentResult";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  await connectDB();
  const result = (await AssessmentResult.findOne({
    assessmentId: id,
  }).lean()) as any;
  if (!result) notFound();

  const gradeVariant =
    result.grade === "Excellent"
      ? "green"
      : result.grade === "Good"
        ? "blue"
        : result.grade === "Average"
          ? "amber"
          : "red";

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Assessment Result</h1>
        <a
          href={`/api/report/assessment/${id}`}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          ⬇ Download PDF
        </a>
      </div>
      <Card>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600">
              {result.percentage}%
            </div>
            <div className="text-sm text-gray-500 mt-1">Overall Score</div>
          </div>
          <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              ["Correct", result.correct, "text-green-600"],
              ["Wrong", result.wrong, "text-red-600"],
              ["Skipped", result.skipped, "text-gray-500"],
              ["Accuracy", `${result.accuracy}%`, "text-blue-600"],
            ].map(([l, v, c]) => (
              <div key={l as string} className="text-center">
                <div className={`text-xl font-bold ${c}`}>{v}</div>
                <div className="text-xs text-gray-500">{l}</div>
              </div>
            ))}
          </div>
          <Badge variant={gradeVariant as any}>{result.grade}</Badge>
        </div>
      </Card>
      <Card>
        <CardTitle>Section Breakdown</CardTitle>
        <div className="space-y-3">
          {Object.entries(result.sectionScores ?? {}).map(
            ([section, data]: any) => (
              <div key={section}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">{section}</span>
                  <span className="font-medium">
                    {data.correct}/{data.total} ({data.pct}%) —{" "}
                    <span
                      className={
                        data.level === "Strong"
                          ? "text-green-600"
                          : data.level === "Weak"
                            ? "text-red-600"
                            : "text-yellow-600"
                      }
                    >
                      {data.level}
                    </span>
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${data.level === "Strong" ? "bg-green-500" : data.level === "Weak" ? "bg-red-500" : "bg-yellow-500"}`}
                    style={{ width: `${data.pct}%` }}
                  />
                </div>
              </div>
            ),
          )}
        </div>
      </Card>
      {result.learningPaths?.length > 0 && (
        <Card>
          <CardTitle>Learning Recommendations</CardTitle>
          <div className="space-y-4">
            {result.learningPaths.map((lp: any) => (
              <div
                key={lp.skill}
                className="border border-gray-200 rounded-lg p-4"
              >
                <p className="font-medium text-gray-900 mb-2">
                  {lp.skill} <Badge variant="red">Weak</Badge>
                </p>
                <ul className="space-y-1">
                  {lp.resources.map((r: any) => (
                    <li key={r.url}>
                      <a
                        href={r.url}
                        target="_blank"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        {r.title}
                      </a>
                      <span className="text-xs text-gray-400"> ({r.type})</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      )}
      <div className="flex gap-3">
        <Link
          href="/student/dashboard"
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
        >
          Back to Dashboard
        </Link>
        <Link
          href="/student/assessment"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
        >
          Retake Assessment
        </Link>
      </div>
    </div>
  );
}
