import { FileText, Trash2, Undo2, Upload } from "lucide-react";
import { useState } from "react";
import { ATTACHMENT_ACCEPT } from "@/lib/validation/project";

export interface EditableFile { id: string; fileName: string }

type Send = (method: "PATCH" | "DELETE", url: string, body?: object) => Promise<boolean>;

export async function saveFileChanges(send: Send, taskId: string, files: EditableFile[], data: FormData) {
  const url = `/api/tasks/${taskId}`;
  for (const file of files) {
    const name = String(data.get(`name:${file.id}`) ?? "").trim();
    if (data.get(`remove:${file.id}`)) await send("DELETE", `${url}?file=${file.id}`);
    else if (name && name !== file.fileName) await send("PATCH", url, { fileId: file.id, fileName: name });
  }
}

function FileRow({ file }: { file: EditableFile }) {
  const [removed, setRemoved] = useState(false);

  return (
    <div className={`flex items-center gap-2 rounded-xl border p-2 ${removed ? "border-red-200 bg-red-50" : "border-orange-200"}`}>
      <FileText aria-hidden className="size-5 shrink-0 text-brand-orange" />
      <input name={`name:${file.id}`} defaultValue={file.fileName} readOnly={removed} aria-label={`Nama file ${file.fileName}`} className={`input-field min-w-0 flex-1 ${removed ? "line-through text-slate-400" : ""}`} />
      {removed && <input type="hidden" name={`remove:${file.id}`} value="1" />}
      {removed ? (
        <button type="button" aria-label={`Batal hapus ${file.fileName}`} title="Batal hapus" onClick={() => setRemoved(false)} className="p-1 text-slate-600 hover:text-brand-dark"><Undo2 className="size-4" /></button>
      ) : (
        <button type="button" aria-label={`Hapus ${file.fileName}`} title="Hapus" onClick={() => setRemoved(true)} className="p-1 text-red-500 hover:text-red-700"><Trash2 className="size-4" /></button>
      )}
    </div>
  );
}

export default function FileFields({ files, inputName, error, canAdd = true }: { files: EditableFile[]; inputName: string; error?: string; canAdd?: boolean }) {
  const [fileName, setFileName] = useState("");

  return (
    <div className="space-y-2">
      <span className="block body-sm font-bold text-slate-600 uppercase tracking-wider">Lampiran (opsional)</span>
      {files.map((f) => <FileRow key={f.id} file={f} />)}
      {canAdd && (
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-orange-300 bg-brand-orange-light/30 p-4 text-center hover:bg-brand-orange-light/60 focus-within:border-brand-orange">
          <Upload className="size-6 text-brand-orange" />
          <span className="body-text font-semibold text-brand-dark break-all">{fileName || (files.length ? "Tambah file baru" : "Klik untuk memilih file")}</span>
          <span className="body-sm text-slate-500">PDF, PNG, JPG, atau DOCX, maksimal 2 MB</span>
          <input type="file" name={inputName} accept={ATTACHMENT_ACCEPT} onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} className="sr-only" />
        </label>
      )}
      {error && <span role="alert" className="block body-sm font-medium text-red-600">{error}</span>}
    </div>
  );
}
