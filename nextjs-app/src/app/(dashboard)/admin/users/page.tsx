import connectDB from "@/lib/db";
import User from "@/models/User";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const { page: pageParam, search } = await searchParams;
  await connectDB();
  const page = parseInt(pageParam ?? "1");
  const limit = 20;
  const query: any = {};
  if (search)
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  const [users, total] = await Promise.all([
    User.find(query)
      .select("-passwordHash -verifyToken -resetToken")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(query),
  ]);
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
      <Card>
        <CardTitle>All Users ({total})</CardTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {["Name", "Email", "Role", "Status", "Joined", "Actions"].map(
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
              {users.map((u: any) => (
                <tr
                  key={u._id.toString()}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-3 px-3 font-medium text-gray-900">
                    {u.name}
                  </td>
                  <td className="py-3 px-3 text-gray-600">{u.email}</td>
                  <td className="py-3 px-3">
                    <Badge variant={u.role === "admin" ? "amber" : "blue"}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="py-3 px-3">
                    <Badge variant={u.isSuspended ? "red" : "green"}>
                      {u.isSuspended ? "Suspended" : "Active"}
                    </Badge>
                  </td>
                  <td className="py-3 px-3 text-gray-500">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/users/${u._id}`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
