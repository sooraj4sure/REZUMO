import PDFDocument from "pdfkit";

interface Props {
  candidate: { name: string; email: string; linkedin: string; github: string };
  skills: Record<string, string[]>;
  atsResult: {
    total: number;
    breakdown: Record<string, number>;
    tips: string[];
    missing_skills: string[];
    grade: string;
  };
  generatedAt: string;
}

const MAX_SCORES: Record<string, number> = {
  skills: 20,
  experience: 17,
  projects: 15,
  structure: 12,
  education: 10,
  keywords: 8,
  contact: 7,
  certifications: 5,
  formatting: 2,
  linkedin: 2,
  github: 2,
};

export async function generateResumePdf(props: Props): Promise<Buffer> {
  const { candidate, skills, atsResult, generatedAt } = props;

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: "A4" });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header banner
    doc.rect(40, 40, doc.page.width - 80, 100).fill("#1e40af");
    doc
      .fillColor("#ffffff")
      .fontSize(20)
      .font("Helvetica-Bold")
      .text("Resume Analysis Report", 56, 56);
    doc.fontSize(12).font("Helvetica").text(candidate.name, 56, 82);
    doc.fontSize(9).text(`Generated: ${generatedAt}`, 56, 100);
    doc
      .fontSize(13)
      .font("Helvetica-Bold")
      .fillColor("#1e40af")
      .text(`ATS Score: ${atsResult.total}/100 · ${atsResult.grade}`, 56, 118);

    let y = 160;

    // Section helper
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

    const row = (label: string, value: string) => {
      doc
        .fontSize(9)
        .font("Helvetica-Bold")
        .fillColor("#64748b")
        .text(label, 40, y, { width: 110, continued: false });
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#1a1a1a")
        .text(value || "—", 155, y);
      y += 16;
    };

    // Contact
    section("Contact Information");
    row("Email", candidate.email);
    row("LinkedIn", candidate.linkedin);
    row("GitHub", candidate.github);
    y += 8;

    // Skills
    section("Detected Skills");
    Object.entries(skills)
      .filter(([k]) => k !== "all")
      .forEach(([cat, list]) => {
        if (!list?.length) return;
        doc
          .fontSize(8)
          .font("Helvetica-Bold")
          .fillColor("#64748b")
          .text(cat.toUpperCase(), 40, y);
        y += 14;
        let x = 40;
        list.forEach((skill) => {
          const w = doc.widthOfString(skill) + 10;
          if (x + w > doc.page.width - 40) {
            x = 40;
            y += 18;
          }
          doc.roundedRect(x, y, w, 14, 4).fill("#dbeafe");
          doc
            .fontSize(8)
            .font("Helvetica")
            .fillColor("#1e40af")
            .text(skill, x + 5, y + 3);
          x += w + 4;
        });
        y += 22;
      });
    y += 8;

    // ATS Breakdown
    section("ATS Score Breakdown");
    Object.entries(atsResult.breakdown ?? {}).forEach(([param, score]) => {
      const max = MAX_SCORES[param] ?? 10;
      const pct = score / max;
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#1a1a1a")
        .text(`${param}`, 40, y, { width: 110 });
      doc.text(`${score}/${max}`, 155, y);
      y += 14;
      doc.roundedRect(40, y, 400, 5, 2).fill("#e2e8f0");
      doc.roundedRect(40, y, 400 * pct, 5, 2).fill("#3b82f6");
      y += 12;
    });
    y += 8;

    // Tips
    if (atsResult.tips?.length > 0) {
      section("Improvement Tips");
      atsResult.tips.forEach((tip, i) => {
        doc
          .fontSize(9)
          .font("Helvetica")
          .fillColor("#1a1a1a")
          .text(`${i + 1}. ${tip}`, 40, y, { width: doc.page.width - 80 });
        y += 16;
      });
    }

    // Footer
    doc
      .fontSize(8)
      .fillColor("#94a3b8")
      .text("ATS Resume Screener", 40, doc.page.height - 40, { align: "left" });

    doc.end();
  });
}
