import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import connectDB from "@/lib/db";
import Question from "@/models/Question";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (guard) return guard;
  const { searchParams } = req.nextUrl;
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");
  const section = searchParams.get("section") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const q = searchParams.get("q") ?? "";
  await connectDB();
  const query: any = {};
  if (section) query.section = section;
  if (difficulty) query.difficulty = difficulty;
  if (q) query.question = { $regex: q, $options: "i" };
  const [questions, total] = await Promise.all([
    Question.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Question.countDocuments(query),
  ]);
  return NextResponse.json({ questions, total, pages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (guard) return guard;
  await connectDB();
  const body = await req.json();
  const question = await Question.create({ ...body, usageCount: 0 });
  return NextResponse.json(question, { status: 201 });
}
