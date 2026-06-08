import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";
import Question from "@/models/Question";
import Assessment from "@/models/Assessment";
import { SKILL_SECTION_MAP, DIFF_MIX } from "@/lib/assessmentConfig";
import { shuffle } from "@/lib/utils";

// async function pickQuestions(section: string, topics: string[]) {
//   const pool: any[] = [];
//   for (const { difficulty, count } of DIFF_MIX) {
//     const qs = await Question.aggregate([
//       {
//         $match: {
//           section,
//           difficulty,
//           ...(topics.length ? { topic: { $in: topics } } : {}),
//         },
//       },
//       { $sample: { size: count } },
//     ]);
//     pool.push(...qs);
//   }
//   return pool;
// }

async function pickQuestions(section: string, topics: string[]) {
  const pool: any[] = [];

  // Test: count all docs in this section regardless of difficulty
  const total = await Question.countDocuments({ section });
  console.log(`Section "${section}" total docs in DB: ${total}`);

  for (const { difficulty, count } of DIFF_MIX) {
    const qs = await Question.aggregate([
      {
        $match: {
          section,
          difficulty,
          ...(topics.length ? { topic: { $in: topics } } : {}),
        },
      },
      { $sample: { size: count } },
    ]);
    console.log(
      `Section: ${section}, Difficulty: ${difficulty}, Topics: ${JSON.stringify(topics)}, Found: ${qs.length}`,
    );
    pool.push(...qs);
  }
  return pool;
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { resumeId } = await req.json();
  await connectDB();
  const resume = await Resume.findOne({
    _id: resumeId,
    userId: (session.user as any).id,
  });
  if (!resume)
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  const skillsData = resume.parsedData?.skills ?? {};
  const detectedSkills: string[] = Object.entries(skillsData)
    .filter(([key]) => key !== "all")
    .flatMap(([_, values]: any) => (Array.isArray(values) ? values : []))
    .map((s: string) => s.toLowerCase());

  console.log("Detected skills:", detectedSkills);
  const sectionsToTest = new Map<string, string[]>();
  for (const skill of detectedSkills) {
    const mapping = SKILL_SECTION_MAP[skill];
    if (!mapping) continue;
    if (!sectionsToTest.has(mapping.section))
      sectionsToTest.set(mapping.section, []);
    sectionsToTest.get(mapping.section)!.push(...mapping.topics);
  }
  console.log("Sections to test:", [...sectionsToTest.keys()]);
  sectionsToTest.set("Numerical Ability", []);
  sectionsToTest.set("Logical Reasoning", []);
  const allQuestions: any[] = [];
  const sections: string[] = [];
  for (const [section, topics] of sectionsToTest) {
    const qs = await pickQuestions(section, topics);
    if (qs.length === 0) continue;
    const shuffled = qs.map((q) => ({
      ...q,
      options: shuffle([...q.options]),
    }));
    allQuestions.push(...shuffled);
    sections.push(section);
  }
  const assessment = await Assessment.create({
    userId: (session.user as any).id,
    resumeId,
    questions: allQuestions.map((q) => q._id),
    sections,
    totalQ: allQuestions.length,
    timeLimitSec: allQuestions.length * 90,
    status: "pending",
  });
  const safe = allQuestions.map(
    ({ _id, section, difficulty, topic, question, options }) => ({
      _id,
      section,
      difficulty,
      topic,
      question,
      options,
    }),
  );
  return NextResponse.json({
    assessmentId: assessment._id,
    questions: safe,
    totalQ: safe.length,
    timeLimitSec: assessment.timeLimitSec,
    sections,
  });
}
