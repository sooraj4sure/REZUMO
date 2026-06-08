import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-2xl text-center space-y-6">
        <h1 className="text-4xl font-bold text-gray-900">ATS Resume Screener</h1>
        <p className="text-lg text-gray-600">
          AI-Powered Resume Analysis, Job Matching & Adaptive Interview Assessment
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/login" className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">
            Login
          </Link>
          <Link href="/register" className="px-6 py-3 border border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition">
            Register
          </Link>
        </div>
      </div>
    </main>
  );
}
