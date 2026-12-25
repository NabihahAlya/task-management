"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, MessageSquare, Paperclip, Pencil, Trash2 } from "lucide-react";
import { TODAY, type Task } from "@/lib/mock-data";
import { useApp } from "@/components/component-shared/DummyDataStore";
import Avatar from "@/components/component-shared/Avatar";
import { formatDate } from "@/lib/format-date";
import { PriorityBadge } from "@/components/component-shared/TaskBadges";

const stripe = { HIGH: "border-l-red-500", MEDIUM: "border-l-yellow-400", LOW: "border-l-slate-300" };

export default function TaskCard({ task, onEdit }: { task: Task; onEdit: () => void }) {
  const { projects, canManage, users, comments, attachments, userName, setStatus, deleteTask } = useApp();
  const project = projects.find((p) => p.id === task.projectId);
  const manage = !!project && canManage(project);
  const late = task.status !== "DONE" && task.dueDate < TODAY;
  const assignee = userName(task.assigneeId);
  const fileCount = attachments.filter((a) => a.taskId === task.id).length;
  const commentCount = comments.filter((c) => c.taskId === task.id).length;

  return (
    <article className={`card group relative cursor-pointer rounded-xl border-l-4 p-3 space-y-2.5 transition hover:-translate-y-0.5 hover:shadow-md ${stripe[task.priority]}`}>
      <div className="flex items-start justify-between gap-2">
        <Link href={`/tasks/${task.id}`} className="body-text font-bold text-brand-dark group-hover:text-brand-orange after:absolute after:inset-0">{task.title}</Link>
        {manage && <span className="relative z-10 flex gap-2 pt-1 text-slate-300">
          <button type="button" aria-label={`Ubah ${task.title}`} onClick={onEdit} className="hover:text-brand-orange"><Pencil className="size-4" /></button>
          <button type="button" aria-label={`Hapus ${task.title}`} onClick={() => confirm(`Hapus task ${task.title}?`) && deleteTask(task)} className="hover:text-red-600"><Trash2 className="size-4" /></button>
        </span>}
      </div>

      <p className="line-clamp-2 body-sm text-slate-500">{task.description}</p>

      <div className="flex flex-wrap items-center gap-2">
        <PriorityBadge priority={task.priority} />
        <span className={`body-sm ${late ? "font-semibold text-red-600" : "text-slate-500"}`}>{formatDate(task.dueDate)}{late && " · Terlambat"}</span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 body-sm text-slate-600">
          <Avatar name={assignee} image={users.find((u) => u.id === task.assigneeId)?.image} className="size-7" />
          <span className="truncate">{assignee}</span>
        </span>
        <span className="flex items-center gap-3 body-sm text-slate-500">
          <span title={`${fileCount} lampiran`} className="flex items-center gap-1"><Paperclip aria-hidden className="size-4" />{fileCount}<span className="sr-only"> lampiran</span></span>
          <span title={`${commentCount} komentar`} className="flex items-center gap-1"><MessageSquare aria-hidden className="size-4" />{commentCount}<span className="sr-only"> komentar</span></span>
        </span>
      </div>

      {/* Status hanya bisa pindah satu langkah */}
      <div className="relative z-10 border-t border-orange-100 pt-2">
        {task.status === "TODO" && <button type="button" onClick={() => setStatus(task, "IN_PROGRESS")} className="btn btn-outline btn-sm w-full">Mulai<ArrowRight className="size-3.5" /></button>}
        {task.status === "IN_PROGRESS" && (
          <span className="flex gap-2">
            <button type="button" aria-label="Kembalikan ke To Do" title="Kembalikan ke To Do" onClick={() => setStatus(task, "TODO")} className="btn btn-outline btn-sm"><ArrowLeft className="size-3.5" /></button>
            <button type="button" onClick={() => setStatus(task, "DONE")} className="btn btn-primary btn-sm flex-1"><Check className="size-3.5" />Selesai</button>
          </span>
        )}
        {task.status === "DONE" && <button type="button" onClick={() => setStatus(task, "IN_PROGRESS")} className="btn btn-sm w-full text-slate-500 hover:bg-slate-100"><ArrowLeft className="size-3.5" />Buka lagi</button>}
      </div>
    </article>
  );
}
