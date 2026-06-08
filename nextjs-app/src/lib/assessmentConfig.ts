export const SKILL_SECTION_MAP: Record<string, { section: string; topics: string[] }> = {
  react:      { section: "React Engineer",  topics: ["Hooks", "Redux", "JSX", "Testing"] },
  nextjs:     { section: "React Engineer",  topics: ["Hooks", "Routing"] },
  vue:        { section: "React Engineer",  topics: ["State Mgmt"] },
  angular:    { section: "React Engineer",  topics: ["Components"] },
  typescript: { section: "React Engineer",  topics: ["TypeScript"] },
  javascript: { section: "React Engineer",  topics: ["JavaScript"] },
  python:     { section: "AI & ML",         topics: ["Python", "ML"] },
  tensorflow: { section: "AI & ML",         topics: ["Deep Learning"] },
  pytorch:    { section: "AI & ML",         topics: ["Deep Learning"] },
  "scikit-learn": { section: "AI & ML",     topics: ["ML"] },
  docker:     { section: "DevOps Engineer", topics: ["Docker"] },
  kubernetes: { section: "DevOps Engineer", topics: ["Kubernetes"] },
  aws:        { section: "DevOps Engineer", topics: ["Cloud", "AWS"] },
  azure:      { section: "DevOps Engineer", topics: ["Cloud"] },
  gcp:        { section: "DevOps Engineer", topics: ["Cloud"] },
  jenkins:    { section: "DevOps Engineer", topics: ["CI/CD"] },
  sap:        { section: "SAP Engineer",    topics: ["ABAP", "HANA"] },
};

export const DIFF_MIX = [
  { difficulty: "Easy",   count: 3 },
  { difficulty: "Medium", count: 5 },
  { difficulty: "Hard",   count: 2 },
];

export const MAX_SCORES: Record<string, number> = {
  skills: 20, experience: 17, projects: 15, structure: 12,
  education: 10, keywords: 8, contact: 7, certifications: 5,
  formatting: 2, linkedin: 2, github: 2,
};
