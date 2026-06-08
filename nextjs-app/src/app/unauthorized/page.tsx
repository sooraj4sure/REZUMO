import Link from "next/link";
export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-red-600">403 — Unauthorized</h1>
        <p className="text-gray-500">You don&apos;t have permission to access this page.</p>
        <Link href="/student/dashboard" className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg">Go to Dashboard</Link>
      </div>
    </div>
  );
}
