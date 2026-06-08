"use client";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MAX_SCORES } from "@/lib/assessmentConfig";

interface ATSResult { total: number; grade: string; breakdown: Record<string, number>; tips: string[]; missing_skills: string[]; }

export function ATSScoreCard({ ats }: { ats: ATSResult }) {
  const radarData = Object.entries(ats.breakdown).map(([k, v]) => ({ subject: k.charAt(0).toUpperCase() + k.slice(1), score: v, max: MAX_SCORES[k] ?? 10 }));
  const gradeVariant = ats.grade === "Excellent" ? "green" : ats.grade === "Good" ? "blue" : ats.grade === "Average" ? "amber" : "red";
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <CardTitle>ATS Score</CardTitle>
        <div className="flex items-center gap-3">
          <span className="text-3xl font-bold text-blue-600">{ats.total}<span className="text-lg text-gray-400">/100</span></span>
          <Badge variant={gradeVariant as any}>{ats.grade}</Badge>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <RadarChart data={radarData}>
          <PolarGrid /><PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} /><PolarRadiusAxis domain={[0, 20]} tick={{ fontSize: 9 }} />
          <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} /><Tooltip />
        </RadarChart>
      </ResponsiveContainer>
      {ats.missing_skills.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Missing Skills</p>
          <div className="flex flex-wrap gap-2">{ats.missing_skills.map(s => <Badge key={s} variant="red">{s}</Badge>)}</div>
        </div>
      )}
      {ats.tips.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Improvement Tips</p>
          <ul className="space-y-1">{ats.tips.map((t, i) => <li key={i} className="text-xs text-gray-600">• {t}</li>)}</ul>
        </div>
      )}
    </Card>
  );
}
