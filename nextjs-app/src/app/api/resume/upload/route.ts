import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { v2 as cloudinary } from "cloudinary";
import connectDB from "@/lib/db";
import Resume from "@/models/Resume";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_SIZE = 10 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("resume") as File;
  if (!file)
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (!ALLOWED_TYPES.includes(file.type))
    return NextResponse.json({ error: "PDF or DOCX only" }, { status: 400 });
  if (file.size > MAX_SIZE)
    return NextResponse.json({ error: "Max 10MB" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const uploadResult = await new Promise<any>((res, rej) =>
    cloudinary.uploader
      .upload_stream(
        { folder: "resumes", resource_type: "raw" },
        (err, result) => (err ? rej(err) : res(result)),
      )
      .end(buffer),
  );

  const parseRes = await fetch(`${process.env.PYTHON_API_URL}/parse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      file_url: uploadResult.secure_url,
      file_type: file.type,
    }),
  });
  const parsed = await parseRes.json();

  await connectDB();
  const resume = await Resume.create({
    userId: (session.user as any).id,
    fileUrl: uploadResult.secure_url,
    fileName: file.name,
    fileType: file.type,
    parsedData: parsed,
    status: "parsed",
  });

  // Auto-trigger ATS scoring — pass cookie so getServerSession works in that route
  const cookie = req.headers.get("cookie") ?? "";
  await fetch(
    `${process.env.NEXTAUTH_URL}/api/resume/${resume._id}/ats-score`,
    {
      method: "POST",
      headers: { cookie },
    },
  );

  return NextResponse.json({ resumeId: resume._id, parsed }, { status: 201 });
}
