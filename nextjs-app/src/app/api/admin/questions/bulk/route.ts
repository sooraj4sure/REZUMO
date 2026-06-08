import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import Question from "@/models/Question";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (guard) return guard;
  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
  const text = await file.text();
  const rows = text.trim().split("\n").slice(1);
  await connectDB();
  let inserted = 0, skipped = 0;
  for (const row of rows) {
    const cols = row.split(",").map(c => c.trim().replace(/^"|"$/g, ""));
    const [csvId, section, difficulty, topic, question, A, B, C, D, answer] = cols;
    if (!question || !answer) { skipped++; continue; }
    try {
      await Question.updateOne({ csvId }, { $setOnInsert: { csvId, section, difficulty, topic, question, options: [A, B, C, D], answer, answerIdx: answer.charCodeAt(0) - "A".charCodeAt(0), usageCount: 0 } }, { upsert: true });
      inserted++;
    } catch { skipped++; }
  }
  const session = await getServerSession(authOptions);
  await logAudit({ adminId: (session!.user as any).id, action: "BULK_IMPORT_QUESTIONS", target: "questions", meta: { inserted, skipped, filename: file.name } });
  return NextResponse.json({ inserted, skipped });
}
