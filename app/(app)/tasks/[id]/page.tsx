"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, Pencil, Play, Trash2 } from "lucide-react";
import { useApp } from "@/components/component-shared/DummyDataStore";
import Avatar from "@/components/component-shared/Avatar";
import EmptyState from "@/components/component-shared/EmptyState";
import { formatDate } from "@/lib/format-date";
import Modal from "@/components/component-shared/Modal";
import PageHeader from "@/components/component-shared/PageHeader";
import StatusSelect from "@/components/component-shared/StatusSelect";
import { PriorityBadge, StatusBadge } from "@/components/component-shared/TaskBadges";
import FileList from "@/components/component-task/FileList";
import ResultNote from "@/components/component-task/ResultNote";
import TaskForm from "@/components/component-task/TaskForm";
import UploadButton from "@/components/component-task/UploadButton";
import type { Attachment } from "@/lib/mock-data";

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const app = useApp();
  const [editing, setEditing] = useState(false);
  const [comment, setComment] = useState("");
  const task = app.tasks.find((t) => t.id === id);
  const project = app.projects.find((p) => p.id === task?.projectId);

  if (!task || !project) return <EmptyState>Task tidak ditemukan atau Anda tidak punya akses. <Link href="/dashboard" className="font-bold text-brand-navy underline">Kembali</Link></EmptyState>;

  const manage = app.canManage(project);
  const comments = app.comments.filter((c) => c.taskId === id);
  const files = app.attachments.filter((a) => a.taskId === id);
  const category = app.categories.find((c) => c.id === task.categoryId);

  const fromGiver = (file: Attachment) => !file.isResult && (file.userId === project.ownerId || !!app.users.find((u) => u.id === file.userId)?.isAdmin);
  const canEdit = (file: Attachment) => manage || file.userId === app.meId;
  const resultFiles = files.filter((f) => !fromGiver(f));
  const assigned = task.assigneeId === app.meId;

  return (
    <>
      <div className="z-20 -mt-3 pt-3 pb-4 bg-background lg:sticky lg:top-[var(--nav-h,0px)] [&>div]:mb-0">
      <Link href={`/projects/${task.projectId}`} className="inline-flex items-center gap-1 body-text font-semibold text-slate-500 hover:text-brand-orange mb-3"><ArrowLeft className="size-4" />{project.title}</Link>
      <PageHeader title={task.title} subtitle={`Kategori: ${category?.name}`}>
        {manage && <button type="button" onClick={() => setEditing(true)} className="btn btn-outline"><Pencil className="size-4" />Ubah Task</button>}
        {task.status === "TODO" && <button type="button" onClick={() => app.setStatus(task, "IN_PROGRESS")} className="btn btn-primary"><Play className="size-4" />Mulai Kerjakan</button>}
        {task.status === "IN_PROGRESS" && <button type="button" onClick={() => app.setStatus(task, "DONE")} className="btn btn-primary"><Check className="size-4" />Tandai Selesai</button>}
      </PageHeader>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_18rem] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          <section className="card space-y-4">
            <div>
              <h2 className="heading-sub mb-2">Penjelasan pengerjaan</h2>
              <p className="body-text leading-relaxed text-slate-700 whitespace-pre-line">{task.description}</p>
            </div>
            <div className="border-t border-orange-200 pt-4 space-y-2">
              <h3 className="heading-sub">Dokumen dari pemberi tugas</h3>
              <FileList files={files.filter(fromGiver)} canEdit={canEdit} empty="Tidak ada dokumen pendukung." />
              {manage && <UploadButton task={task} label="Unggah dokumen" />}
            </div>
          </section>

          <section className="card space-y-2">
            <h2 className="heading-sub">Hasil pekerjaan</h2>
            {assigned && <ResultNote key={task.id} task={task} />}
            {!assigned && task.result && <p className="body-text leading-relaxed text-slate-700 whitespace-pre-line">{task.result}</p>}
            {resultFiles.length > 0 && <FileList files={resultFiles} canEdit={canEdit} empty="" />}
            {assigned && <UploadButton task={task} label="Unggah hasil" isResult />}
            {!assigned && (
              <p className="body-sm text-slate-400">
                {!task.result && resultFiles.length === 0 && "Belum ada hasil. "}Hasil diisi oleh penanggung jawab: {app.userName(task.assigneeId)}.
              </p>
            )}
          </section>

          <section className="card space-y-3">
            <h2 className="heading-sub">Komentar ({comments.length})</h2>
            {comments.length === 0 && <p className="body-text text-slate-400">Belum ada komentar. Jadilah yang pertama.</p>}
            <ul className="space-y-3">
              {comments.map((c) => (
                <li key={c.id} className="flex gap-3">
                  <Avatar name={app.userName(c.userId)} image={app.users.find((u) => u.id === c.userId)?.image} />
                  <div className="flex-1 min-w-0 rounded-xl bg-brand-yellow-light/40 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="body-sm text-slate-500"><b className="text-brand-dark">{app.userName(c.userId)}</b> · {formatDate(c.date)}</p>
                      <span className="flex gap-2 text-slate-400">
                        {c.userId === app.meId && <button type="button" aria-label="Ubah komentar" onClick={() => { const text = prompt("Ubah komentar", c.content)?.trim(); if (text) app.editComment(c.id, text); }} className="hover:text-brand-orange"><Pencil className="size-3.5" /></button>}
                        {(c.userId === app.meId || app.role === "ADMIN") && <button type="button" aria-label="Hapus komentar" onClick={() => confirm("Hapus komentar ini?") && app.deleteComment(c.id)} className="hover:text-red-600"><Trash2 className="size-3.5" /></button>}
                      </span>
                    </div>
                    <p className="body-text text-slate-700 whitespace-pre-line">{c.content}</p>
                  </div>
                </li>
              ))}
            </ul>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (comment.trim()) { app.addComment(task.id, comment.trim()); setComment(""); } }}>
              <input aria-label="Tulis komentar" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Tulis komentar..." className="input-field" />
              <button type="submit" className="btn btn-primary" disabled={!comment.trim()}>Kirim</button>
            </form>
          </section>
        </div>

        <aside className="card space-y-4 body-text lg:sticky lg:top-[calc(var(--nav-h,0px)+8.5rem)]">
          <label className="block space-y-1">
            <span className="body-sm font-bold text-slate-500 uppercase">Status</span>
            <StatusSelect task={task} onChange={(status) => app.setStatus(task, status)} />
          </label>
          <p className="flex gap-1.5"><StatusBadge status={task.status} /><PriorityBadge priority={task.priority} /></p>
          <p><span className="block body-sm font-bold text-slate-500 uppercase">Pemberi tugas</span>{app.userName(project.ownerId)}</p>
          <p><span className="block body-sm font-bold text-slate-500 uppercase">Penanggung jawab</span>{app.userName(task.assigneeId)}</p>
          <p><span className="block body-sm font-bold text-slate-500 uppercase">Deadline</span>{formatDate(task.dueDate)}</p>
        </aside>
      </div>

      {editing && (
        <Modal title="Ubah Task" onClose={() => setEditing(false)}>
          <TaskForm task={task} projectId={task.projectId} onDone={() => setEditing(false)} />
        </Modal>
      )}
    </>
  );
}
