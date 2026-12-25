"use client";

import Link from "next/link";
import { useState } from "react";
import { LayoutGrid, Pencil, Plus, Search, Table2, Trash2 } from "lucide-react";
import ProjectForm from "@/components/component-project/ProjectForm";
import type { Project } from "@/lib/mock-data";
import { useApp } from "@/components/component-shared/DummyDataStore";
import Avatar from "@/components/component-shared/Avatar";
import EmptyState from "@/components/component-shared/EmptyState";
import { formatDate } from "@/lib/format-date";
import Modal from "@/components/component-shared/Modal";
import PageHeader from "@/components/component-shared/PageHeader";
import ProgressBar from "@/components/component-shared/ProgressBar";

const filters = { all: "Semua", owned: "Sebagai Owner", joined: "Sebagai Anggota" };
type Filter = keyof typeof filters;

export default function ProjectList() {
  const { role, meId, users, projects, tasks, userName, canManage, deleteProject, projectView, setProjectView } = useApp();
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const shown = projects.filter((p) =>
    (role === "ADMIN" || filter === "all" || (filter === "owned") === (p.ownerId === meId)) &&
    p.title.toLowerCase().includes(search.toLowerCase()));

  // Data dan elemen yang sama dipakai oleh tampilan kartu dan tabel
  const rows = shown.map((p) => {
    const list = tasks.filter((t) => t.projectId === p.id);
    const percent = list.length ? Math.round((list.filter((t) => t.status === "DONE").length / list.length) * 100) : 0;
    const members = (
      <span className="flex -space-x-2">
        {p.memberIds.slice(0, 4).map((id) => <Avatar key={id} name={userName(id)} image={users.find((u) => u.id === id)?.image} />)}
        {p.memberIds.length > 4 && <span className="size-8 rounded-full bg-slate-100 body-sm inline-flex items-center justify-center">+{p.memberIds.length - 4}</span>}
      </span>
    );
    const owner = <span className={`badge whitespace-nowrap ${p.ownerId === meId ? "badge-review" : "badge-todo"}`}>{userName(p.ownerId)}</span>;
    const actions = canManage(p) && (
      <span className="flex gap-2 text-slate-400">
        <button type="button" aria-label={`Ubah ${p.title}`} onClick={() => setEditing(p)} className="hover:text-brand-orange"><Pencil className="size-4" /></button>
        <button type="button" aria-label={`Hapus ${p.title}`} onClick={() => confirm(`Hapus project ${p.title} beserta semua task-nya?`) && deleteProject(p.id)} className="hover:text-red-600"><Trash2 className="size-4" /></button>
      </span>
    );
    return { p, taskCount: list.length, percent, members, owner, actions };
  });

  return (
    <>
      <PageHeader title="Project" subtitle={role === "ADMIN" ? "Seluruh project" : "Kelola tugas dan pantau progres tim"}>
        <button type="button" onClick={() => setEditing("new")} className="btn btn-primary"><Plus className="size-4" />Tambah Project</button>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        {role === "MEMBER" && (
          <nav aria-label="Filter project" className="flex gap-6 overflow-x-auto hide-scrollbar border-b-2 border-orange-200">
            {(Object.keys(filters) as Filter[]).map((key) => {
              const active = filter === key;
              return (
                <button key={key} type="button" aria-current={active ? "true" : undefined} onClick={() => setFilter(key)} className={`-mb-0.5 cursor-pointer whitespace-nowrap border-b-[3px] px-1 pb-2.5 pt-1 body-lg font-semibold transition-colors ${active ? "border-brand-orange text-brand-orange-dark" : "border-transparent text-slate-500 hover:border-orange-300 hover:text-brand-dark"}`}>
                  {filters[key]}
                </button>
              );
            })}
          </nav>
        )}
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:ml-auto">
        <div className="relative flex-1 min-w-48 sm:w-80 sm:flex-none">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-brand-orange" />
          <input type="search" aria-label="Cari project" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama project..." className="input-field pl-10 border-orange-300 shadow-sm placeholder:text-slate-500" />
        </div>
          <div role="group" aria-label="Pilih tampilan" className="flex gap-1 rounded-xl border border-orange-200 bg-white p-1">
            {([["card", "Tampilan kartu", LayoutGrid], ["table", "Tampilan tabel", Table2]] as const).map(([key, label, Icon]) => (
              <button key={key} type="button" aria-label={label} title={label} aria-pressed={projectView === key} onClick={() => setProjectView(key)} className={`rounded-lg p-1.5 transition ${projectView === key ? "bg-brand-orange text-white" : "text-slate-500 hover:bg-brand-orange-light"}`}>
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {shown.length === 0 && <EmptyState>{projects.length === 0 ? "Belum ada project. Klik Tambah Project untuk memulai." : "Tidak ada project yang cocok."}</EmptyState>}

      {rows.length > 0 && projectView === "table" && (
        <div className="card overflow-x-auto p-0">
          <table className="data-table">
            <thead>
              <tr>{["Project", "Owner", "Anggota", "Task", "Progres", "Dibuat", "Aksi"].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map(({ p, taskCount, percent, members, owner, actions }) => (
                <tr key={p.id}>
                  <td className="min-w-48"><Link href={`/projects/${p.id}`} className="font-semibold text-brand-dark hover:text-brand-orange">{p.title}</Link></td>
                  <td>{owner}</td>
                  <td>{members}</td>
                  <td>{taskCount}</td>
                  <td className="min-w-44">
                    <span className="flex items-center gap-2">
                      <span className="flex-1"><ProgressBar value={percent} label={p.title} /></span>
                      <span className="body-sm text-slate-500 w-9 text-right">{percent}%</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap text-slate-500">{formatDate(p.createdAt)}</td>
                  <td>{actions || <span className="text-slate-400">-</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {projectView === "card" && (
        <div className="stagger grid sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {rows.map(({ p, taskCount, percent, members, owner, actions }) => (
            <article key={p.id} className="card flex flex-col gap-4 transition hover:-translate-y-1 hover:shadow-lg hover:border-brand-orange/60">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/projects/${p.id}`} className="heading-sub hover:text-brand-orange">{p.title}</Link>
                  <p className="body-sm text-slate-500">Dibuat {formatDate(p.createdAt)}</p>
                </div>
                {actions}
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between body-sm text-slate-500"><span>{taskCount} task</span><span>{percent}% selesai</span></div>
                <ProgressBar value={percent} label={p.title} />
              </div>
              <div className="flex items-center justify-between gap-2">
                {members}
                <span className="flex min-w-0 items-center gap-1.5 body-sm text-slate-500">Owner {owner}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing === "new" ? "Tambah Project" : "Ubah Project"} onClose={() => setEditing(null)}>
          <ProjectForm project={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
