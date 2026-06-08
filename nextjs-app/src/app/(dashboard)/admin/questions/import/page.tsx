"use client";
import { useState, useRef } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function BulkImportPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/questions/bulk", { method: "POST", body: formData });
    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Bulk Import Questions</h1>
      <Card>
        <CardTitle>Upload CSV</CardTitle>
        <p className="text-sm text-gray-500 mb-4">CSV format: id, section, difficulty, topic, question, A, B, C, D, answer</p>
        <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={e => e.target.files?.[0] && handleUpload(e.target.files[0])} />
        <Button onClick={() => inputRef.current?.click()} loading={loading}>Choose CSV File</Button>
        {result && (
          <div className="mt-4 p-3 bg-green-50 rounded-lg text-sm">
            <p className="text-green-700 font-medium">Import complete</p>
            <p className="text-green-600">Inserted: {result.inserted} · Skipped: {result.skipped}</p>
          </div>
        )}
      </Card>
    </div>
  );
}
