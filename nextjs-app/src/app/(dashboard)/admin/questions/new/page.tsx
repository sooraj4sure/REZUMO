"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const SECTIONS = [
  "React Engineer",
  "AI & ML",
  "DevOps Engineer",
  "SAP Engineer",
];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function NewQuestionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    section: "",
    difficulty: "",
    topic: "",
    question: "",
    options: ["", "", "", ""],
    answerIdx: 0,
  });

  const set = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const setOption = (i: number, value: string) => {
    const options = [...form.options];
    options[i] = value;
    setForm((prev) => ({ ...prev, options }));
  };

  const handleSubmit = async () => {
    if (
      !form.section ||
      !form.difficulty ||
      !form.topic ||
      !form.question ||
      form.options.some((o) => !o.trim())
    ) {
      setError("All fields are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, answer: form.options[form.answerIdx] }),
      });
      if (!res.ok)
        throw new Error(
          (await res.json()).error ?? "Failed to create question",
        );
      router.push("/admin/questions");
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Add New Question</h1>
        <button
          onClick={() => router.back()}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← Back
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Section
            </label>
            <select
              value={form.section}
              onChange={(e) => set("section", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select section</option>
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty
            </label>
            <select
              value={form.difficulty}
              onChange={(e) => set("difficulty", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select difficulty</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Topic
          </label>
          <input
            value={form.topic}
            onChange={(e) => set("topic", e.target.value)}
            placeholder="e.g. Hooks, Docker, ABAP"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Question
          </label>
          <textarea
            value={form.question}
            onChange={(e) => set("question", e.target.value)}
            rows={3}
            placeholder="Enter the question text"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Options{" "}
            <span className="text-gray-400 font-normal">
              (select the correct answer)
            </span>
          </label>
          <div className="space-y-2">
            {form.options.map((opt, i) => (
              <div key={i} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="answer"
                  checked={form.answerIdx === i}
                  onChange={() => set("answerIdx", i)}
                  className="accent-blue-600"
                />
                <input
                  value={opt}
                  onChange={(e) => setOption(i, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  className={`flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${form.answerIdx === i ? "border-blue-400 bg-blue-50" : "border-gray-300"}`}
                />
                {form.answerIdx === i && (
                  <span className="text-xs text-blue-600 font-medium">
                    Correct
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Saving..." : "Save Question"}
        </button>
      </div>
    </div>
  );
}
