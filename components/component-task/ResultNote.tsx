"use client";

import { useState } from "react";
import { useApp } from "@/components/component-shared/DummyDataStore";
import type { Task } from "@/lib/mock-data";

export default function ResultNote({ task }: { task: Task }) {
  const { saveResult } = useApp();
  const [text, setText] = useState(task.result ?? "");

  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); saveResult(task, text.trim()); }}>
      <textarea aria-label="Catatan hasil" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Tulis hasil pekerjaan, catatan, atau tautan..." className="input-field" />
      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary btn-sm" disabled={text.trim() === (task.result ?? "")}>Simpan catatan</button>
      </div>
    </form>
  );
}
