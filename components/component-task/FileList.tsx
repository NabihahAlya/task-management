import { Download, FileText } from "lucide-react";
import type { TaskDetail } from "@/lib/services/task";

export default function FileList({ taskId, files, empty }: { taskId: string; files: TaskDetail["files"]; empty: string }) {
  if (files.length === 0) return <p className="body-text text-slate-400">{empty}</p>;

  return (
    <ul className="space-y-2">
      {files.map((f) => (
        <li key={f.id} className="flex items-center gap-3 rounded-xl border border-orange-200 p-3 body-text">
          <FileText className="size-8 shrink-0 text-brand-orange" />
          <span className="flex-1 min-w-0">
            <span className="block truncate font-semibold">{f.fileName}</span>
            <span className="body-sm text-slate-500">{Math.ceil(f.size / 1000)} KB · {f.uploaderName}</span>
          </span>
          <a href={`/api/tasks/${taskId}?file=${f.id}`} download aria-label={`Unduh ${f.fileName}`} className="btn btn-soft btn-sm"><Download className="size-4" /><span className="hidden sm:inline">Unduh</span></a>
        </li>
      ))}
    </ul>
  );
}
