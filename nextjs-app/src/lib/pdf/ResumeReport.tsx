import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const S = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: "#1a1a1a" },
  coverBg: {
    backgroundColor: "#1e40af",
    padding: 32,
    borderRadius: 8,
    marginBottom: 20,
  },
  coverTitle: {
    fontSize: 20,
    color: "#ffffff",
    fontWeight: "bold",
    marginBottom: 6,
  },
  coverSub: { fontSize: 12, color: "#bfdbfe", marginBottom: 4 },
  scoreBadge: {
    marginTop: 10,
    backgroundColor: "#ffffff",
    padding: "6 12",
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  badgeText: { color: "#1e40af", fontWeight: "bold", fontSize: 13 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1e40af",
    marginTop: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingBottom: 4,
  },
  row: { flexDirection: "row", marginBottom: 4 },
  label: { width: 110, color: "#64748b", fontSize: 9 },
  value: { flex: 1, fontSize: 9 },
  barWrap: {
    flex: 1,
    height: 5,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    marginTop: 2,
  },
  barFill: { height: 5, backgroundColor: "#3b82f6", borderRadius: 3 },
  pill: {
    backgroundColor: "#dbeafe",
    color: "#1e40af",
    padding: "2 5",
    borderRadius: 8,
    fontSize: 8,
    marginRight: 3,
    marginBottom: 3,
  },
  pillWeak: {
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    padding: "2 5",
    borderRadius: 8,
    fontSize: 8,
    marginRight: 3,
    marginBottom: 3,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    color: "#94a3b8",
    fontSize: 8,
  },
});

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

export const ResumeReport = ({
  candidate,
  skills,
  atsResult,
  generatedAt,
}: Props) => (
  <Document>
    <Page size="A4" style={S.page}>
      <View style={S.coverBg}>
        <Text style={S.coverTitle}>Resume Analysis Report</Text>
        <Text style={S.coverSub}>{candidate.name}</Text>
        <Text style={{ ...S.coverSub, fontSize: 9 }}>
          Generated: {generatedAt}
        </Text>
        <View style={S.scoreBadge}>
          <Text style={S.badgeText}>
            ATS Score: {atsResult.total}/100 · {atsResult.grade}
          </Text>
        </View>
      </View>
      <Text style={S.sectionTitle}>Contact Information</Text>
      {[
        ["Email", candidate.email],
        ["LinkedIn", candidate.linkedin],
        ["GitHub", candidate.github],
      ].map(([l, v]) => (
        <View style={S.row} key={l}>
          <Text style={S.label}>{l}</Text>
          <Text style={S.value}>{v || "—"}</Text>
        </View>
      ))}
      <Text style={S.sectionTitle}>Detected Skills</Text>
      {Object.entries(skills)
        .filter(([k]) => k !== "all")
        .map(([cat, list]) =>
          list?.length ? (
            <View key={cat} style={{ marginBottom: 6 }}>
              <Text style={{ fontSize: 8, color: "#64748b", marginBottom: 3 }}>
                {cat.toUpperCase()}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {list.map((s) => (
                  <Text key={s} style={S.pill}>
                    {s}
                  </Text>
                ))}
              </View>
            </View>
          ) : null,
        )}
      <Text style={S.sectionTitle}>ATS Score Breakdown</Text>
      {Object.entries(atsResult.breakdown ?? {}).map(([param, score]) => {
        const max = MAX_SCORES[param] ?? 10;
        return (
          <View key={param} style={{ marginBottom: 5 }}>
            <View style={S.row}>
              <Text style={S.label}>{param}</Text>
              <Text style={{ fontSize: 9 }}>
                {score}/{max}
              </Text>
            </View>
            <View style={S.barWrap}>
              <View
                style={{ ...S.barFill, width: `${(score / max) * 100}%` }}
              />
            </View>
          </View>
        );
      })}
      {atsResult.tips?.length > 0 && (
        <>
          <Text style={S.sectionTitle}>Improvement Tips</Text>
          {atsResult.tips.map((tip, i) => (
            <Text key={i} style={{ fontSize: 9, marginBottom: 3 }}>
              {i + 1}. {tip}
            </Text>
          ))}
        </>
      )}
      <View style={S.footer} fixed>
        <Text>ATS Resume Screener</Text>
        <Text
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
        />
      </View>
    </Page>
  </Document>
);
