"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Pencil, Plus, UserMinus } from "lucide-react";
import { useApp } from "@/components/component-shared/DummyDataStore";
import CategoryBoard, { type SortBy } from "@/components/component-project/CategoryBoard";
import Avatar from "@/components/component-shared/Avatar";
import EmptyState from "@/components/component-shared/EmptyState";
import { formatDate } from "@/lib/format-date";
import Modal from "@/components/component-shared/Modal";
import ProgressBar from "@/components/component-shared/ProgressBar";
import SearchFilter from "@/components/component-shared/SearchFilter";
import ProjectForm from "@/components/component-project/ProjectForm";
import TaskForm from "@/components/component-task/TaskForm";
import FormField from "@/components/component-shared/FormField";
import { statuses, statusLabel, type Task } from "@/lib/mock-data";

type TaskModal = { task?: Task } | null;

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const app = useApp();
  const [modal, setModal] = useState<TaskModal>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [assignee, setAssignee] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("priority");
  const [email, setEmail] = useState("");
  const [editingProject, setEditingProject] = useState(false);
  const project = app.projects.find((p) => p.id === id);

  if (!project) return <EmptyState>Project tidak ditemukan atau Anda tidak punya akses. <Link href="/dashboard" className="font-bold text-brand-navy underline">Kembali</Link></EmptyState>;

  const manage = app.canManage(project);
  const tasks = app.tasks.filter((t) => t.projectId === id);
  const categories = app.categories.filter((c) => c.projectId === id);
  const filtered = tasks.filter((t) =>
    (!status || t.status === status) && (!assignee || t.assigneeId === assignee) && (!categoryId || t.categoryId === categoryId) && t.title.toLowerCase().includes(search.toLowerCase()));
  const activeFilters = [status, assignee, categoryId].filter(Boolean).length;
  const percent = tasks.length ? Math.round((tasks.filter((t) => t.status === "DONE").length / tasks.length) * 100) : 0;
  const logs = app.logs.filter((l) => l.projectId === id).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <Link href="/dashboard" className="inline-flex items-center gap-1 body-text font-semibold text-slate-500 hover:text-brand-orange mb-3"><ArrowLeft className="size-4" />Semua project</Link>
      <div className="grid grid-cols-1 lg:grid-cols-4 items-center gap-4 mb-5">
        <div className="lg:col-span-3 min-w-0">
          <h1 className="heading-page">{project.title}</h1>
          <p className="body-text text-slate-500 mt-1">Owner: {app.userName(project.ownerId)} · Dibuat {formatDate(project.createdAt)}</p>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between gap-2 body-sm text-slate-500">
            <span className="font-bold text-brand-dark">{percent}% selesai</span>
            <span>{tasks.filter((t) => t.status === "DONE").length} dari {tasks.length} task</span>
          </div>
          <ProgressBar value={percent} label="Progres project" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">
        <div className="lg:col-span-3 min-w-0">
          <div className="sticky top-[var(--nav-h,0px)] z-20 -mt-3 mb-1 flex flex-wrap gap-3 bg-background py-3">
            <SearchFilter value={search} onChange={setSearch} placeholder="Cari task..." activeFilters={activeFilters} onReset={() => { setStatus(""); setAssignee(""); setCategoryId(""); }}>
                <FormField label="Status">
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
                    <option value="">Semua status</option>
                    {statuses.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
                  </select>
                </FormField>
                <FormField label="Penanggung jawab">
                  <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className="input-field">
                    <option value="">Semua anggota</option>
                    {project.memberIds.map((m) => <option key={m} value={m}>{app.userName(m)}</option>)}
                  </select>
                </FormField>
                <FormField label="Kategori">
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-field">
                    <option value="">Semua kategori</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </FormField>
                <FormField label="Urutkan">
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)} className="input-field">
                    <option value="priority">Prioritas</option>
                    <option value="date">Deadline</option>
                  </select>
                </FormField>
            </SearchFilter>

            {manage && <button type="button" onClick={() => setModal({})} className="btn btn-primary"><Plus className="size-4" />Tambah Task</button>}
          </div>

          {tasks.length === 0 ? (
            <EmptyState>{manage ? "Belum ada task. Klik Tambah Task untuk memulai." : "Belum ada task dari owner project."}</EmptyState>
          ) : filtered.length === 0 ? (
            <EmptyState>Tidak ada task yang cocok.</EmptyState>
          ) : (
            <div className="space-y-3">
              {categories.map((c) => {
                const visible = filtered.filter((t) => t.categoryId === c.id);
                if (visible.length === 0) return null;
                return (
                  <CategoryBoard key={c.id} category={c} all={tasks.filter((t) => t.categoryId === c.id)} visible={visible} status={status} sortBy={sortBy} forceOpen={Boolean(search || status || assignee || categoryId)} manage={manage} onEdit={(task) => setModal({ task })} />
                );
              })}
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[calc(var(--nav-h,0px)+0.75rem)] lg:max-h-[calc(100vh-var(--nav-h,0px)-1.5rem)] lg:overflow-y-auto hide-scrollbar">
          {(manage || project.description) && (
            <section className="card space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="heading-sub">Deskripsi project</h2>
                {manage && <button type="button" aria-label="Ubah project" title="Ubah project" onClick={() => setEditingProject(true)} className="text-slate-400 hover:text-brand-orange"><Pencil className="size-4" /></button>}
              </div>
              {project.description
                ? <p className="body-text leading-relaxed text-slate-700 whitespace-pre-line break-words">{project.description}</p>
                : <p className="body-text text-slate-400">Belum ada deskripsi atau arahan.</p>}
            </section>
          )}

          <section className="card space-y-3">
            <h2 className="heading-sub">Anggota ({project.memberIds.length})</h2>
            {manage && (
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (app.addMemberByEmail(project, email)) setEmail(""); }}>
                <input type="email" required aria-label="Email anggota" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email anggota" className="input-field min-w-0" />
                <button type="submit" className="btn btn-primary btn-sm">Tambah</button>
              </form>
            )}
            <ul className="divide-y divide-orange-100">
              {project.memberIds.map((m) => {
                const user = app.users.find((u) => u.id === m);
                return (
                  <li key={m} className="flex items-center gap-3 py-2.5">
                    <Avatar name={app.userName(m)} image={user?.image} />
                    <span className="flex-1 min-w-0">
                      <span className="block body-text font-semibold truncate">{app.userName(m)}</span>
                      <span className="block body-sm text-slate-500 truncate" title={user?.email}>{user?.email}</span>
                    </span>
                    {m === project.ownerId && <span className="badge badge-review">Owner</span>}
                    {manage && m !== project.ownerId && (
                      <button type="button" aria-label={`Keluarkan ${app.userName(m)}`} onClick={() => confirm(`Keluarkan ${app.userName(m)}?`) && app.removeMember(project.id, m)} className="text-slate-400 hover:text-red-600"><UserMinus className="size-4" /></button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {manage && (
            <section className="card">
              <h2 className="heading-sub mb-2">Aktivitas terbaru</h2>
              {logs.length === 0 ? (
                <p className="body-text text-slate-400">Belum ada aktivitas.</p>
              ) : (
                <ul className="divide-y divide-orange-100">
                  {logs.slice(0, 5).map((l) => (
                    <li key={l.id} className="py-2">
                      <p className="body-text"><b>{app.userName(l.userId)}</b> · {l.description}</p>
                      <p className="body-sm text-slate-500">{formatDate(l.date)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </aside>
      </div>

      {editingProject && (
        <Modal title="Ubah Project" onClose={() => setEditingProject(false)}>
          <ProjectForm project={project} onDone={() => setEditingProject(false)} />
        </Modal>
      )}

      {modal && (
        <Modal title={modal.task ? "Ubah Task" : "Tambah Task"} onClose={() => setModal(null)}>
          <TaskForm task={modal.task} projectId={project.id} onDone={() => setModal(null)} />
        </Modal>
      )}
    </>
  );
}
