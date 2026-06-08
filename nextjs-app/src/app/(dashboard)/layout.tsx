import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const isAdmin = (session.user as any).role === "admin";

  const studentLinks = [
    { href: "/student/dashboard", label: "Dashboard" },
    { href: "/student/resume", label: "My Resumes" },
    { href: "/student/assessment", label: "Assessments" },
    { href: "/student/recommendations", label: "Job Matches" },
  ];
  const adminLinks = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/resumes", label: "Resumes" },
    { href: "/admin/questions", label: "Questions" },
    { href: "/admin/assessments", label: "Assessments" },
    { href: "/admin/export", label: "Export" },
    { href: "/admin/audit", label: "Audit Log" },
  ];
  const links = isAdmin ? adminLinks : studentLinks;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-bold text-blue-600 text-sm">ATS System</h2>
          <p className="text-xs text-gray-500 mt-0.5 truncate">{session.user?.email}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="block px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition">{l.label}</Link>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-200">
          <Link href="/api/auth/signout" className="block px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 transition">Sign Out</Link>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
