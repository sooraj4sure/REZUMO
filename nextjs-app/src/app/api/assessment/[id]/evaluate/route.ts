import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Assessment from "@/models/Assessment";
import AssessmentResult from "@/models/AssessmentResult";
import { LEARNING_MAP } from "@/lib/learningMap";

const SECTION_SKILL_MAP: Record<string, string[]> = {
  "React Engineer": ["React", "TypeScript", "Next.js"],
  "AI & ML": ["Python", "Machine Learning", "TensorFlow"],
  "DevOps Engineer": ["Docker", "Kubernetes", "CI/CD", "AWS"],
  "SAP Engineer": ["SAP", "ABAP", "HANA"],
  "Numerical Ability": ["Quantitative Aptitude"],
  "Logical Reasoning": ["Logical Reasoning"],
};

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  await connectDB();
  const assessment = await Assessment.findById(id).populate<{
    questions: any[];
  }>("questions");
  if (!assessment || assessment.status !== "submitted") {
    return NextResponse.json(
      { error: "Not found or not submitted" },
      { status: 404 },
    );
  }

  const submittedAnswers: Record<string, number> = Object.fromEntries(
    assessment.answers,
  );
  let correct = 0,
    wrong = 0,
    skipped = 0;
  const sectionMap: Record<string, { correct: number; total: number }> = {};
  const questionResults: any[] = [];

  for (const q of assessment.questions) {
    const qId = q._id.toString();
    const chosen = submittedAnswers[qId];
    const isCorrect = chosen !== undefined && chosen === q.answerIdx;
    if (chosen === undefined) skipped++;
    else if (isCorrect) correct++;
    else wrong++;
    if (!sectionMap[q.section])
      sectionMap[q.section] = { correct: 0, total: 0 };
    sectionMap[q.section].total++;
    if (isCorrect) sectionMap[q.section].correct++;
    questionResults.push({
      questionId: qId,
      section: q.section,
      difficulty: q.difficulty,
      chosen,
      correctIdx: q.answerIdx,
      isCorrect,
    });
  }

  const sectionScores: Record<string, any> = {};
  const weakSkills: string[] = [],
    strongSkills: string[] = [];

  for (const [sec, { correct: c, total: t }] of Object.entries(sectionMap)) {
    const pct = Math.round((c / t) * 100);
    const level = pct >= 70 ? "Strong" : pct >= 40 ? "Average" : "Weak";
    sectionScores[sec] = { correct: c, total: t, pct, level };
    const skills = SECTION_SKILL_MAP[sec] ?? [sec];
    if (level === "Strong") strongSkills.push(...skills);
    else if (level === "Weak") weakSkills.push(...skills);
  }

  // Build learning paths using LEARNING_MAP directly — never stringify
  const learningPaths = [...new Set(weakSkills)].map((skill) => ({
    skill,
    resources: (LEARNING_MAP[skill] ?? []).map((r) => ({
      title: r.title,
      url: r.url,
      type: r.type,
    })),
  }));

  const totalQ = assessment.totalQ;
  const percentage = Math.round((correct / totalQ) * 100);
  const accuracy =
    correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;
  const grade =
    percentage >= 85
      ? "Excellent"
      : percentage >= 70
        ? "Good"
        : percentage >= 50
          ? "Average"
          : "Needs Work";

  console.log(
    "learningPaths sample:",
    JSON.stringify(learningPaths[0], null, 2),
  );
  const result = await AssessmentResult.create({
    assessmentId: assessment._id,
    userId: assessment.userId,
    resumeId: assessment.resumeId,
    totalQ,
    correct,
    wrong,
    skipped,
    score: correct,
    percentage,
    accuracy,
    timeTakenSec: assessment.timeTakenSec,
    avgTimePerQ: assessment.timeTakenSec / totalQ,
    sectionScores,
    questionResults,
    strongSkills: [...new Set(strongSkills)],
    weakSkills: [...new Set(weakSkills)],
    learningPaths,
    grade,
  });

  await Assessment.findByIdAndUpdate(id, { status: "evaluated" });
  return NextResponse.json(result);
}
