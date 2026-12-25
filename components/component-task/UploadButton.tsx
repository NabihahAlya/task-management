"use client";

import { Upload } from "lucide-react";
import { useApp } from "@/components/component-shared/DummyDataStore";
import { useToast } from "@/components/Toast";
import type { Task } from "@/lib/mock-data";
import { ATTACHMENT_ACCEPT, checkAttachment } from "@/lib/validation/project";

export default function UploadButton({ task, label, isResult = false }: { task: Task; label: string; isResult?: boolean }) {
  const { uploadAttachment } = useApp();
  const toast = useToast();

  function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const error = checkAttachment(file);
    if (error) toast({ type: "error", title: error });
    else uploadAttachment(task, file, isResult);
  }

  return (
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-orange-300 bg-brand-orange-light/30 p-3 body-text font-semibold text-brand-orange-dark hover:bg-brand-orange-light/60 focus-within:border-brand-orange">
      <Upload className="size-4" />
      {label}
      <span className="body-sm font-normal text-slate-500">PDF, PNG, JPG, DOCX, maks 2 MB</span>
      <input type="file" accept={ATTACHMENT_ACCEPT} onChange={upload} className="sr-only" />
    </label>
  );
}
