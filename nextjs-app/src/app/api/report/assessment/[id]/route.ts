import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import AssessmentResult from "@/models/AssessmentResult";
import { format } from "date-fns";
import PDFDocument from "pdfkit";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  await connectDB();
  const result = (await AssessmentResult.findOne({
    assessmentId: id,
  }).lean()) as any;
  if (!result)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: "A4" });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header
    doc.rect(40, 40, doc.page.width - 80, 90).fill("#1e40af");
    doc
      .fillColor("#ffffff")
      .fontSize(20)
      .font("Helvetica-Bold")
      .text("Assessment Result Report", 56, 56);
    doc
      .fontSize(11)
      .font("Helvetica")
      .text(`Grade: ${result.grade}  ·  Score: ${result.percentage}%`, 56, 84);
    doc.fontSize(9).text(`Generated: ${format(new Date(), "PPP")}`, 56, 104);

    let y = 150;

    const section = (title: string) => {
      doc
        .moveTo(40, y)
        .lineTo(doc.page.width - 40, y)
        .strokeColor("#e2e8f0")
        .stroke();
      doc
        .fontSize(11)
        .font("Helvetica-Bold")
        .fillColor("#1e40af")
        .text(title, 40, y + 4);
      y += 24;
    };

    // Summary
    section("Summary");
    const summaryItems = [
      ["Total Questions", result.totalQ],
      ["Correct", result.correct],
      ["Wrong", result.wrong],
      ["Skipped", result.skipped],
      ["Accuracy", `${result.accuracy}%`],
      [
        "Time Taken",
        `${Math.floor(result.timeTakenSec / 60)}m ${result.timeTakenSec % 60}s`,
      ],
    ];
    summaryItems.forEach(([label, value]) => {
      doc
        .fontSize(9)
        .font("Helvetica-Bold")
        .fillColor("#64748b")
        .text(String(label), 40, y, { width: 150 });
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#1a1a1a")
        .text(String(value), 200, y);
      y += 16;
    });
    y += 8;

    // Section Breakdown
    section("Section Breakdown");
    Object.entries(result.sectionScores ?? {}).forEach(([sec, data]: any) => {
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#1a1a1a")
        .text(`${sec}`, 40, y, { width: 200 });
      doc.text(
        `${data.correct}/${data.total} (${data.pct}%) — ${data.level}`,
        250,
        y,
      );
      y += 14;
      doc.roundedRect(40, y, 400, 5, 2).fill("#e2e8f0");
      doc
        .roundedRect(40, y, 400 * (data.pct / 100), 5, 2)
        .fill(
          data.level === "Strong"
            ? "#22c55e"
            : data.level === "Weak"
              ? "#ef4444"
              : "#f59e0b",
        );
      y += 14;
    });
    y += 8;

    // Strong Skills
    if (result.strongSkills?.length > 0) {
      section("Strong Skills");
      let x = 40;
      result.strongSkills.forEach((skill: string) => {
        const w = doc.widthOfString(skill) + 10;
        if (x + w > doc.page.width - 40) {
          x = 40;
          y += 18;
        }
        doc.roundedRect(x, y, w, 14, 4).fill("#dcfce7");
        doc
          .fontSize(8)
          .font("Helvetica")
          .fillColor("#166534")
          .text(skill, x + 5, y + 3);
        x += w + 4;
      });
      y += 22;
    }

    // Weak Skills
    if (result.weakSkills?.length > 0) {
      section("Weak Skills");
      let x = 40;
      result.weakSkills.forEach((skill: string) => {
        const w = doc.widthOfString(skill) + 10;
        if (x + w > doc.page.width - 40) {
          x = 40;
          y += 18;
        }
        doc.roundedRect(x, y, w, 14, 4).fill("#fee2e2");
        doc
          .fontSize(8)
          .font("Helvetica")
          .fillColor("#991b1b")
          .text(skill, x + 5, y + 3);
        x += w + 4;
      });
      y += 22;
    }

    // Learning Paths
    if (result.learningPaths?.length > 0) {
      section("Learning Recommendations");
      result.learningPaths.forEach((lp: any) => {
        doc
          .fontSize(10)
          .font("Helvetica-Bold")
          .fillColor("#1a1a1a")
          .text(lp.skill, 40, y);
        y += 14;
        lp.resources?.forEach((r: any) => {
          doc
            .fontSize(8)
            .font("Helvetica")
            .fillColor("#2563eb")
            .text(`• ${r.title} (${r.type})`, 52, y);
          y += 12;
        });
        y += 4;
      });
    }

    // Footer
    doc
      .fontSize(8)
      .fillColor("#94a3b8")
      .text("ATS Assessment Report", 40, doc.page.height - 40, {
        align: "left",
      });

    doc.end();
  });

  return new NextResponse(pdfBuffer as any, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="assessment-report-${id}.pdf"`,
    },
  });
}
