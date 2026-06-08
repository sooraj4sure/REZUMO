"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface Question {
  _id: string;
  section: string;
  difficulty: string;
  topic: string;
  question: string;
  options: string[];
}

interface QuizEngineProps {
  assessmentId: string;
  questions: Question[];
  totalQ: number;
  timeLimitSec: number;
  sections: string[];
}

export function QuizEngine({
  assessmentId,
  questions,
  totalQ,
  timeLimitSec,
  sections,
}: QuizEngineProps) {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(timeLimitSec);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(`quiz_${assessmentId}`);
    if (saved) setAnswers(JSON.parse(saved));
  }, [assessmentId]);

  useEffect(() => {
    localStorage.setItem(`quiz_${assessmentId}`, JSON.stringify(answers));
  }, [answers, assessmentId]);

  useEffect(() => {
    const t = setInterval(
      () =>
        setTimeLeft((p) => {
          if (p <= 1) {
            clearInterval(t);
            handleSubmit();
            return 0;
          }
          return p - 1;
        }),
      1000,
    );
    return () => clearInterval(t);
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    const timeTakenSec = timeLimitSec - timeLeft;
    await fetch(`/api/assessment/${assessmentId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, timeTakenSec }),
    });
    localStorage.removeItem(`quiz_${assessmentId}`);
    router.push(`/student/assessment/${assessmentId}/result`);
  };

  // Guard: no questions loaded
  if (!questions || questions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center text-gray-500">
        <p className="text-lg font-medium">
          No questions found for this assessment.
        </p>
        <p className="text-sm mt-2">
          Please go back and generate a new assessment.
        </p>
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="mt-4"
        >
          Go Back
        </Button>
      </div>
    );
  }

  const q = questions[current];
  const mins = Math.floor(timeLeft / 60),
    secs = timeLeft % 60;
  const diffVariant =
    q.difficulty === "Easy"
      ? "green"
      : q.difficulty === "Medium"
        ? "amber"
        : "red";

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {sections.map((s) => (
            <Badge key={s} variant="blue">
              {s}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            {current + 1} / {totalQ}
          </span>
          <span
            className={`font-mono text-sm font-bold ${timeLeft < 60 ? "text-red-600" : "text-gray-700"}`}
          >
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
        </div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all"
          style={{ width: `${((current + 1) / totalQ) * 100}%` }}
        />
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">
            {q.section} · {q.topic}
          </span>
          <Badge variant={diffVariant as any}>{q.difficulty}</Badge>
        </div>
        <p className="text-base font-medium text-gray-900">{q.question}</p>
        <div className="grid grid-cols-1 gap-2">
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => setAnswers((prev) => ({ ...prev, [q._id]: i }))}
              className={`text-left px-4 py-3 rounded-lg border text-sm transition ${answers[q._id] === i ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 hover:border-blue-300"}`}
            >
              <span className="font-medium">
                {String.fromCharCode(65 + i)}.
              </span>{" "}
              {opt}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrent((p) => Math.max(0, p - 1))}
          disabled={current === 0}
        >
          Previous
        </Button>
        {current < totalQ - 1 ? (
          <Button onClick={() => setCurrent((p) => p + 1)}>Next</Button>
        ) : (
          <Button onClick={handleSubmit} loading={submitting} variant="primary">
            Submit
          </Button>
        )}
      </div>
    </div>
  );
}
