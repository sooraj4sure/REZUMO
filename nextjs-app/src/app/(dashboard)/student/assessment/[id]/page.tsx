// import { getServerSession } from "next-auth";
// import { authOptions } from "@/lib/auth";
// import connectDB from "@/lib/db";
// import Assessment from "@/models/Assessment";
// import Question from "@/models/Question";
// import { QuizEngine } from "@/components/assessment/QuizEngine";
// import { notFound } from "next/navigation";

// export default async function AssessmentPage({
//   params,
// }: {
//   params: Promise<{ id: string }>;
// }) {
//   const { id } = await params;
//   const session = await getServerSession(authOptions);
//   await connectDB();
//   const assessment = (await Assessment.findOne({
//     _id: id,
//     userId: (session?.user as any)?.id,
//   }).lean()) as any;
//   if (!assessment) notFound();
//   const questions = await Question.find({ _id: { $in: assessment.questions } })
//     .select("-answerIdx -answer")
//     .lean();
//   const safe = questions.map((q: any) => ({
//     _id: q._id.toString(),
//     section: q.section,
//     difficulty: q.difficulty,
//     topic: q.topic,
//     question: q.question,
//     options: q.options,
//   }));
//   return (
//     <div className="min-h-screen bg-gray-50">
//       <QuizEngine
//         assessmentId={id}
//         questions={safe}
//         totalQ={assessment.totalQ}
//         timeLimitSec={assessment.timeLimitSec}
//         sections={assessment.sections}
//       />
//     </div>
//   );
// }
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Assessment from "@/models/Assessment";
import Question from "@/models/Question";
import { QuizEngine } from "@/components/assessment/QuizEngine";
import { notFound } from "next/navigation";

export default async function AssessmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  await connectDB();

  const assessment = (await Assessment.findOne({
    _id: id,
    userId: (session?.user as any)?.id,
  }).lean()) as any;
  if (!assessment) notFound();

  // Guard: no questions stored
  if (!assessment.questions || assessment.questions.length === 0) {
    return (
      <div className="p-6 text-center text-gray-500">
        No questions found for this assessment.
      </div>
    );
  }

  const questions = (await Question.find({ _id: { $in: assessment.questions } })
    .select("-answerIdx -answer")
    .lean()) as any[];

  // Preserve the original order from assessment.questions
  const questionMap = new Map(questions.map((q: any) => [q._id.toString(), q]));
  const ordered = assessment.questions
    .map((qid: any) => questionMap.get(qid.toString()))
    .filter(Boolean);

  const safe = ordered.map((q: any) => ({
    _id: q._id.toString(),
    section: q.section,
    difficulty: q.difficulty,
    topic: q.topic,
    question: q.question,
    options: q.options,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <QuizEngine
        assessmentId={id}
        questions={safe}
        totalQ={assessment.totalQ}
        timeLimitSec={assessment.timeLimitSec}
        sections={assessment.sections}
      />
    </div>
  );
}
