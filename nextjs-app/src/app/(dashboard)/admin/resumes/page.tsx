import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import User from "@/models/User";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

export default async function AdminResumesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  await connectDB();
  const page = parseInt(pageParam ?? "1");
  const limit = 20;

  const [resumes, total] = await Promise.all([
    Resume.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Resume.countDocuments(),
  ]);

  const userIds = [...new Set(resumes.map((r: any) => r.userId?.toString()))];
  const users = await User.find({ _id: { $in: userIds } })
    .select("name email")
    .lean();
  const userMap: Record<string, any> = {};
  users.forEach((u: any) => {
    userMap[u._id.toString()] = u;
  });

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Resumes ({total})</h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {["User", "Email", "File Name", "ATS Score", "Date"].map(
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
              {resumes.map((r: any) => {
                const user = userMap[r.userId?.toString()];
                return (
                  <tr
                    key={r._id.toString()}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-3 font-medium text-gray-900">
                      {user ? (
                        <Link
                          href={`/admin/users/${user._id}`}
                          className="hover:underline text-blue-600"
                        >
                          {user.name}
                        </Link>
                      ) : (
                        "Unknown"
                      )}
                    </td>
                    <td className="py-3 px-3 text-gray-600">
                      {user?.email ?? "—"}
                    </td>
                    <td className="py-3 px-3 text-gray-700 max-w-xs truncate">
                      {r.fileName ?? "—"}
                    </td>
                    <td className="py-3 px-3">
                      <Badge
                        variant={
                          r.atsScore >= 70
                            ? "green"
                            : r.atsScore >= 40
                              ? "amber"
                              : "red"
                        }
                      >
                        {r.atsScore ?? 0}/100
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-gray-500">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-4">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/admin/resumes?page=${p}`}
                className={`px-3 py-1 text-sm rounded-md border ${p === page ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}
              >
                {p}
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
