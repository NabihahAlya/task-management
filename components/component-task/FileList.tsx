"use client";

import { Download, FileText, Pencil, Trash2 } from "lucide-react";
import { useApp } from "@/components/component-shared/DummyDataStore";
import { useToast } from "@/components/Toast";
import type { Attachment } from "@/lib/mock-data";

export default function FileList({ files, canEdit, empty }: { files: Attachment[]; canEdit: (file: Attachment) => boolean; empty: string }) {
  const { userName, renameAttachment, deleteAttachment } = useApp();
  const toast = useToast();
  if (files.length === 0) return <p className="body-text text-slate-400">{empty}</p>;

  return (
    <ul className="space-y-2">
      {files.map((f) => (
        <li key={f.id} className="flex items-center gap-3 rounded-xl border border-orange-200 p-3 body-text">
          <FileText className="size-8 shrink-0 text-brand-orange" />
          <span className="flex-1 min-w-0">
            <span className="block truncate font-semibold">{f.fileName}</span>
            <span className="body-sm text-slate-500">{Math.ceil(f.size / 1000)} KB · {userName(f.userId)}</span>
          </span>
          <button type="button" aria-label={`Unduh ${f.fileName}`} onClick={() => toast({ type: "info", title: "Unduhan belum aktif di desain ini" })} className="btn btn-soft btn-sm"><Download className="size-4" /><span className="hidden sm:inline">Unduh</span></button>
          {canEdit(f) && (
            <span className="flex gap-2 text-slate-400">
              <button type="button" aria-label={`Ganti nama ${f.fileName}`} onClick={() => { const name = prompt("Nama file baru", f.fileName)?.trim(); if (name) renameAttachment(f.id, name); }} className="hover:text-brand-orange"><Pencil className="size-4" /></button>
              <button type="button" aria-label={`Hapus ${f.fileName}`} onClick={() => confirm(`Hapus ${f.fileName}?`) && deleteAttachment(f.id)} className="hover:text-red-600"><Trash2 className="size-4" /></button>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
