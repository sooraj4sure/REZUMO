import { Card, CardTitle } from "@/components/ui/Card";

export default function ExportPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Export Data</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardTitle>Users Export</CardTitle>
          <p className="text-sm text-gray-500 mb-4">Download all users with resume counts and average ATS scores.</p>
          <a href="/api/admin/export/users" className="inline-block px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition">⬇ Download users.csv</a>
        </Card>
        <Card>
          <CardTitle>Results Export</CardTitle>
          <p className="text-sm text-gray-500 mb-4">Download all assessment results with scores and grades.</p>
          <a href="/api/admin/export/results" className="inline-block px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition">⬇ Download results.csv</a>
        </Card>
      </div>
    </div>
  );
}
