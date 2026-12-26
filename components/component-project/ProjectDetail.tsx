"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Pencil, Plus, UserMinus, Mail, X } from "lucide-react";
import useApi from "@/app/hooks/useApi";
import { useDialog } from "@/components/component-shared/Dialog";
import type { ProjectDetail as Project, TaskItem } from "@/lib/services/project";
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
import { statuses, statusLabel } from "@/lib/validation/project";
import LinkText from "@/components/component-shared/LinkText";

type TaskModal = { task?: TaskItem } | null;

export default function ProjectDetail({ project }: { project: Project }) {
  const send = useApi();
  const { confirm } = useDialog();
  const url = `/api/projects/${project.id}`;
  const [modal, setModal] = useState<TaskModal>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [assignee, setAssignee] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("priority");
  const [email, setEmail] = useState("");
  const [editingProject, setEditingProject] = useState(false);
  const [fullDescription, setFullDescription] = useState(false);
  const { tasks, categories, members, invitations, logs, canManage: manage } = project;
  const filtered = tasks.filter((t) =>
    (!status || t.status === status) && (!assignee || t.assigneeId === assignee) && (!categoryId || t.categoryId === categoryId) && t.title.toLowerCase().includes(search.toLowerCase()));
  const activeFilters = [status, assignee, categoryId].filter(Boolean).length;
  const percent = tasks.length ? Math.round((tasks.filter((t) => t.status === "DONE").length / tasks.length) * 100) : 0;

  return (
    <>
      <Link href="/dashboard" className="inline-flex items-center gap-1 body-text font-semibold text-slate-500 hover:text-brand-orange mb-3"><ArrowLeft className="size-4" />Semua project</Link>
      <div className="grid grid-cols-1 lg:grid-cols-4 items-center gap-4 mb-5">
        <div className="lg:col-span-3 min-w-0">
          <h1 className="heading-page">{project.title}</h1>
          <p className="body-text text-slate-500 mt-1">Owner: {project.ownerName} · Dibuat {formatDate(project.createdAt)}</p>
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
        <div className="order-2 lg:order-1 lg:col-span-3 min-w-0">
          <div className="sticky top-[var(--nav-h,0px)] z-20 -mt-3 mb-1 flex gap-3 bg-background py-3">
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
                    {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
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

            <button type="button" aria-label="Tambah Task" title="Tambah Task" onClick={() => setModal({})} className="btn btn-primary shrink-0"><Plus className="size-4" /><span className="hidden sm:inline">Tambah Task</span></button>
          </div>

          {tasks.length === 0 ? (
            <EmptyState>Belum ada task. Klik Tambah Task untuk memulai.</EmptyState>
          ) : filtered.length === 0 ? (
            <EmptyState>Tidak ada task yang cocok.</EmptyState>
          ) : (
            <div className="space-y-3">
              {categories.map((c) => {
                const firstId = categories.find((k) => filtered.some((t) => t.categoryId === k.id && t.status !== "DONE"))?.id;
                const visible = filtered.filter((t) => t.categoryId === c.id);
                if (visible.length === 0) return null;
                return (
                  <CategoryBoard key={c.id} first={c.id === firstId} projectId={project.id} category={c} all={tasks.filter((t) => t.categoryId === c.id)} visible={visible} status={status} sortBy={sortBy} forceOpen={Boolean(search || status || assignee || categoryId)} manage={manage} onEdit={(task) => setModal({ task })} />
                );
              })}
            </div>
          )}
        </div>

        <aside className="contents lg:block lg:order-2 lg:space-y-4 lg:sticky lg:top-[calc(var(--nav-h,0px)+0.75rem)] lg:max-h-[calc(100vh-var(--nav-h,0px)-1.5rem)] lg:overflow-y-auto hide-scrollbar">
          {(manage || project.description) && (
            <section className="order-1 card space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="heading-sub">Deskripsi project</h2>
                {manage && <button type="button" aria-label="Ubah project" title="Ubah project" onClick={() => setEditingProject(true)} className="text-brand-orange hover:text-brand-orange-dark"><Pencil className="size-4" /></button>}
              </div>
              {project.description
                ? <p className={`body-text leading-relaxed text-slate-700 whitespace-pre-line break-words ${fullDescription ? "" : "max-lg:line-clamp-5"}`}><LinkText text={project.description} /></p>
                : <p className="body-text text-slate-400">Belum ada deskripsi atau arahan.</p>}
              {(project.description.length > 160 || project.description.split("\n").length > 5) && (
                <button type="button" aria-expanded={fullDescription} onClick={() => setFullDescription(!fullDescription)} className="lg:hidden body-sm font-bold text-brand-orange">{fullDescription ? "Sembunyikan" : "Selengkapnya"}</button>
              )}
            </section>
          )}

          <section className="order-3 card space-y-3">
            <h2 className="heading-sub">Anggota ({members.length})</h2>
            {manage && (
              <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (await send("POST", url, { email })) setEmail(""); }}>
                <input type="email" required aria-label="Email anggota" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email anggota" className="input-field min-w-0" />
                <button type="submit" className="btn btn-primary btn-sm">Tambah</button>
              </form>
            )}
            <ul className="divide-y divide-orange-100">
              {members.map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-2.5">
                  <Avatar name={m.name} image={m.image} />
                  <span className="flex-1 min-w-0">
                    <span className="block body-text font-semibold truncate">{m.name}</span>
                    <span className="block body-sm text-slate-500 truncate" title={m.email}>{m.email}</span>
                  </span>
                  {m.isOwner && <span className="badge badge-review">Owner</span>}
                  {manage && !m.isOwner && (
                    <button type="button" aria-label={`Keluarkan ${m.name}`} onClick={async () => (await confirm(`Keluarkan ${m.name}?`)) && send("DELETE", `${url}?member=${m.id}`)} className="text-red-500 hover:text-red-700"><UserMinus className="size-4" /></button>
                  )}
                </li>
              ))}
              {invitations.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-2.5">
                  <Mail aria-hidden className="size-8 shrink-0 rounded-full bg-slate-100 p-2 text-slate-500" />
                  <span className="flex-1 min-w-0 body-sm text-slate-500 truncate" title={i.email}>{i.email}</span>
                  <span className="badge badge-todo">Menunggu</span>
                  <button type="button" aria-label={`Batalkan undangan ${i.email}`} onClick={async () => (await confirm(`Hapus undangan untuk ${i.email}?`)) && send("DELETE", `${url}?invite=${i.id}`)} className="text-red-500 hover:text-red-700"><X className="size-4" /></button>
                </li>
              ))}
            </ul>
          </section>

          {manage && (
            <section className="order-3 card">
              <h2 className="heading-sub mb-2">Aktivitas terbaru</h2>
              {logs.length === 0 ? (
                <p className="body-text text-slate-400">Belum ada aktivitas.</p>
              ) : (
                <ul className="divide-y divide-orange-100">
                  {logs.slice(0, 5).map((l) => (
                    <li key={l.id} className="py-2">
                      <p className="body-text"><b>{l.userName}</b> · {l.description}</p>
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
          <ProjectForm project={project} onSave={(input) => send("PATCH", url, input)} onDone={() => setEditingProject(false)} />
        </Modal>
      )}

      {modal && (
        <Modal title={modal.task ? "Ubah Task" : "Tambah Task"} onClose={() => setModal(null)}>
          <TaskForm task={modal.task} projectId={project.id} categories={categories} members={members} onDone={() => setModal(null)} />
        </Modal>
      )}
    </>
  );
}
