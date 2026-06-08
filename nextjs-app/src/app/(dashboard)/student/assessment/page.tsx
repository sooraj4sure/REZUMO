"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";

export default function AssessmentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeId = searchParams.get("resumeId") ?? "";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    if (!resumeId) { setError("Please upload a resume first."); return; }
    setLoading(true);
    const res = await fetch("/api/assessment/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resumeId }) });
    if (!res.ok) { setError("Failed to generate assessment."); setLoading(false); return; }
    const { assessmentId } = await res.json();
    router.push(`/student/assessment/${assessmentId}`);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Assessments</h1>
      <Card>
        <CardTitle>Start New Assessment</CardTitle>
        <p className="text-sm text-gray-500 mb-4">Your assessment will be generated based on the skills detected in your resume. Make sure you have uploaded a resume first.</p>
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
        <Button onClick={handleStart} loading={loading}>Generate Assessment</Button>
      </Card>
    </div>
  );
}
