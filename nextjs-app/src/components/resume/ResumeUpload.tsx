"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export function ResumeUpload() {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFile = async (file: File) => {
    setError(""); setUploading(true);
    const formData = new FormData();
    formData.append("resume", file);
    try {
      const res = await fetch("/api/resume/upload", { method: "POST", body: formData });
      if (!res.ok) { const d = await res.json(); setError(d.error || "Upload failed"); return; }
      const { resumeId } = await res.json();
      router.push(`/student/resume/${resumeId}`);
    } catch { setError("Upload failed. Try again."); }
    finally { setUploading(false); }
  };

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-10 text-center transition ${dragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"}`}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
    >
      <input ref={inputRef} type="file" accept=".pdf,.docx" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
      <p className="text-gray-500 mb-4">Drag and drop your resume here, or</p>
      <Button onClick={() => inputRef.current?.click()} loading={uploading} disabled={uploading}>
        {uploading ? "Uploading..." : "Browse File"}
      </Button>
      <p className="text-xs text-gray-400 mt-3">Supports PDF and DOCX · Max 10MB</p>
      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
    </div>
  );
}
