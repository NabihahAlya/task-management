"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Check, Pencil, Play, Trash2 } from "lucide-react";
import useApi from "@/app/hooks/useApi";
import { useDialog } from "@/components/component-shared/Dialog";
import Avatar from "@/components/component-shared/Avatar";
import { formatDate, formatDateTime } from "@/lib/format-date";
import Modal from "@/components/component-shared/Modal";
import PageHeader from "@/components/component-shared/PageHeader";
import StatusSelect from "@/components/component-shared/StatusSelect";
import { PriorityBadge, StatusBadge } from "@/components/component-shared/TaskBadges";
import FileList from "@/components/component-task/FileList";
import ResultForm from "@/components/component-task/ResultForm";
import TaskForm from "@/components/component-task/TaskForm";
import type { TaskDetail as Task } from "@/lib/services/task";
import LinkText from "@/components/component-shared/LinkText";

export default function TaskDetail({ task }: { task: Task }) {
  const send = useApi();
  const { confirm, prompt } = useDialog();
  const url = `/api/tasks/${task.id}`;
  const [editing, setEditing] = useState(false);
  const [editingResult, setEditingResult] = useState(false);
  const [comment, setComment] = useState("");

  const { comments, files, assigned } = task;
  const setStatus = (status: Task["status"]) => send("PATCH", url, { status });
  const resultFiles = files.filter((f) => f.isResult);
  const documents = files.filter((f) => !f.isResult);
  const editableResults = resultFiles.filter((f) => f.canEdit);
  const hasResult = Boolean(task.result) || resultFiles.length > 0;

  return (
    <>
      <div className="z-20 -mt-3 pt-3 pb-4 bg-background lg:sticky lg:top-[var(--nav-h,0px)] [&>div]:mb-0">
      <Link href={`/projects/${task.projectId}`} className="inline-flex items-center gap-1 body-text font-semibold text-slate-500 hover:text-brand-orange mb-3"><ArrowLeft className="size-4" />{task.projectTitle}</Link>
      <PageHeader title={task.title} subtitle={`Kategori: ${task.category}`}>
        <button type="button" onClick={() => setEditing(true)} className="btn btn-outline max-sm:px-2.5"><Pencil className="size-4" />Ubah Task</button>
        {task.status === "TODO" && <button type="button" onClick={() => setStatus("IN_PROGRESS")} className="btn btn-primary max-sm:px-2.5"><Play className="size-4" />Mulai Kerjakan</button>}
        {task.status === "IN_PROGRESS" && <button type="button" onClick={() => setStatus("DONE")} className="btn btn-primary max-sm:px-2.5"><Check className="size-4" />Tandai Selesai</button>}
      </PageHeader>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_18rem] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          <section className="card space-y-4">
            <div>
              <h2 className="heading-sub mb-2">Penjelasan pengerjaan</h2>
              <p className="body-text leading-relaxed text-slate-700 whitespace-pre-line"><LinkText text={task.description} /></p>
            </div>
            <div className="border-t border-orange-200 pt-4 space-y-2">
              <h3 className="heading-sub">Dokumen dari pemberi tugas</h3>
              <FileList taskId={task.id} files={documents} empty="Tidak ada dokumen pendukung." />
            </div>
          </section>

          <section className="card space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="heading-sub">Hasil pekerjaan</h2>
              {(assigned || editableResults.length > 0) && (
                <button type="button" onClick={() => setEditingResult(true)} className="btn btn-outline btn-sm"><Pencil className="size-4" />{hasResult ? "Ubah Hasil" : "Isi Hasil"}</button>
              )}
            </div>
            {task.result && <p className="body-text leading-relaxed text-slate-700 whitespace-pre-line">{task.result}</p>}
            {resultFiles.length > 0 && <FileList taskId={task.id} files={resultFiles} empty="" />}
            {!hasResult && <p className="body-sm text-slate-400">Belum ada hasil.{!assigned && ` Hasil diisi oleh penanggung jawab: ${task.assigneeName}.`}</p>}
          </section>

          <section className="card space-y-3">
            <h2 className="heading-sub">Komentar ({comments.length})</h2>
            {comments.length === 0 && <p className="body-text text-slate-400">Belum ada komentar. Jadilah yang pertama.</p>}
            <ul className="space-y-3">
              {comments.map((c) => (
                <li key={c.id} className="flex gap-3">
                  <Avatar name={c.userName} image={c.image} />
                  <div className="flex-1 min-w-0 rounded-xl bg-brand-yellow-light/40 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="body-sm text-slate-500"><b className="text-brand-dark">{c.userName}</b> · {formatDateTime(c.date)}</p>
                      <span className="flex gap-2 text-slate-400">
                        {c.canEdit && <button type="button" aria-label="Ubah komentar" onClick={async () => { const text = (await prompt("Ubah komentar", c.content))?.trim(); if (text) send("PATCH", url, { commentId: c.id, content: text }); }} className="text-brand-orange hover:text-brand-orange-dark"><Pencil className="size-3.5" /></button>}
                        {c.canDelete && <button type="button" aria-label="Hapus komentar" onClick={async () => (await confirm("Hapus komentar ini?")) && send("DELETE", `${url}?comment=${c.id}`)} className="text-red-500 hover:text-red-700"><Trash2 className="size-3.5" /></button>}
                      </span>
                    </div>
                    <p className="body-text text-slate-700 whitespace-pre-line">{c.content}</p>
                  </div>
                </li>
              ))}
            </ul>
            <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (comment.trim() && (await send("POST", url, { content: comment.trim() }))) setComment(""); }}>
              <input aria-label="Tulis komentar" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Tulis komentar..." className="input-field" />
              <button type="submit" className="btn btn-primary" disabled={!comment.trim()}>Kirim</button>
            </form>
          </section>
        </div>

        <aside className="card space-y-4 body-text lg:sticky lg:top-[calc(var(--nav-h,0px)+8.5rem)]">
          <label className="block space-y-1">
            <span className="body-sm font-bold text-slate-500 uppercase">Status</span>
            <StatusSelect task={task} onChange={setStatus} />
          </label>
          <p className="flex gap-1.5"><StatusBadge status={task.status} /><PriorityBadge priority={task.priority} /></p>
          <p><span className="block body-sm font-bold text-slate-500 uppercase">Pemberi tugas</span>{task.ownerName}</p>
          <p><span className="block body-sm font-bold text-slate-500 uppercase">Penanggung jawab</span>{task.assigneeName}</p>
          <p><span className="block body-sm font-bold text-slate-500 uppercase">Deadline</span>{task.dueDate ? formatDate(task.dueDate) : "Tanpa deadline"}</p>
        </aside>
      </div>

      {editingResult && (
        <Modal title="Hasil Pekerjaan" onClose={() => setEditingResult(false)}>
          <ResultForm taskId={task.id} result={task.result} files={editableResults} assigned={assigned} onDone={() => setEditingResult(false)} />
        </Modal>
      )}

      {editing && (
        <Modal title="Ubah Task" onClose={() => setEditing(false)}>
          <TaskForm task={task} projectId={task.projectId} categories={task.categories} members={task.members} onDone={() => setEditing(false)} />
        </Modal>
      )}
    </>
  );
}
