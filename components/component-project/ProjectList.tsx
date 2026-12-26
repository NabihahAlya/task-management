"use client";

import Link from "next/link";
import { useState } from "react";
import { LayoutGrid, Pencil, Plus, Search, Table2, Trash2 } from "lucide-react";
import ProjectForm from "@/components/component-project/ProjectForm";
import useApi from "@/app/hooks/useApi";
import { useDialog } from "@/components/component-shared/Dialog";
import type { ProjectSummary } from "@/lib/services/project";
import Avatar from "@/components/component-shared/Avatar";
import EmptyState from "@/components/component-shared/EmptyState";
import { formatDate } from "@/lib/format-date";
import Modal from "@/components/component-shared/Modal";
import PageHeader from "@/components/component-shared/PageHeader";
import ProgressBar from "@/components/component-shared/ProgressBar";

const filters = { all: "Semua", owned: "Owner", joined: "Anggota" };
type Filter = keyof typeof filters;

export default function ProjectList({ projects, isAdmin }: { projects: ProjectSummary[]; isAdmin: boolean }) {
  const send = useApi();
  const { confirm } = useDialog();
  const [editing, setEditing] = useState<ProjectSummary | "new" | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [projectView, setProjectView] = useState<"card" | "table">("card");

  const matches = (p: ProjectSummary, key: Filter) => key === "all" || (key === "owned") === p.isOwner;
  const shown = projects.filter((p) => (isAdmin || matches(p, filter)) && p.title.toLowerCase().includes(search.toLowerCase()));

  const rows = shown.map((p) => {
    const members = (
      <span className="flex -space-x-2">
        {p.members.slice(0, 4).map((m) => <Avatar key={m.id} name={m.name} image={m.image} />)}
        {p.members.length > 4 && <span className="size-8 rounded-full bg-slate-100 body-sm inline-flex items-center justify-center">+{p.members.length - 4}</span>}
      </span>
    );
    const owner = <span className={`badge whitespace-nowrap ${p.isOwner ? "badge-review" : "badge-todo"}`}>{p.ownerName}</span>;
    const actions = p.canManage && (
      <span className="flex gap-2 text-slate-400">
        <button type="button" aria-label={`Ubah ${p.title}`} onClick={() => setEditing(p)} className="text-brand-orange hover:text-brand-orange-dark"><Pencil className="size-4" /></button>
        <button type="button" aria-label={`Hapus ${p.title}`} onClick={async () => (await confirm(`Hapus project ${p.title} beserta semua task-nya?`)) && send("DELETE", `/api/projects/${p.id}`)} className="text-red-500 hover:text-red-700"><Trash2 className="size-4" /></button>
      </span>
    );
    return { p, taskCount: p.taskCount, percent: p.percent, members, owner, actions };
  });

  return (
    <>
      <PageHeader title="Project" subtitle={isAdmin ? "Seluruh project" : "Kelola tugas dan pantau progres tim"}>
        <button type="button" aria-label="Tambah Project" title="Tambah Project" onClick={() => setEditing("new")} className="btn btn-primary"><Plus className="size-4" /><span className="hidden sm:inline">Tambah Project</span></button>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        {!isAdmin && (
          <nav aria-label="Filter project" className="grid w-full grid-cols-3 sm:flex sm:w-auto sm:gap-6 border-b-2 border-orange-200">
            {(Object.keys(filters) as Filter[]).map((key) => {
              const active = filter === key;
              return (
                <button key={key} type="button" aria-current={active ? "true" : undefined} onClick={() => setFilter(key)} className={`-mb-0.5 cursor-pointer whitespace-nowrap border-b-[3px] px-1 pb-2.5 pt-1 text-sm sm:text-base font-semibold transition-colors ${active ? "border-brand-orange text-brand-orange-dark" : "border-transparent text-slate-500 hover:border-orange-300 hover:text-brand-dark"}`}>
                  {key !== "all" && <span className="hidden sm:inline">Sebagai </span>}{filters[key]}
                </button>
              );
            })}
          </nav>
        )}
        <div className="flex w-full items-center gap-3 sm:w-auto sm:ml-auto">
        <div className="relative flex-1 min-w-0 sm:w-80 sm:flex-none">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-brand-orange" />
          <input type="search" aria-label="Cari project" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama project..." className="input-field pl-10 border-orange-300 shadow-sm placeholder:text-slate-500" />
        </div>
          <div role="group" aria-label="Pilih tampilan" className="flex shrink-0 gap-1 rounded-xl border border-orange-200 bg-white p-1">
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
          <table className="data-table max-md:[&_td]:border max-md:[&_th]:border max-md:[&_td]:border-orange-200 max-md:[&_th]:border-orange-200 max-md:[&_td]:px-2.5 max-md:[&_th]:px-2.5">
            <thead>
              <tr>
                <th>Project</th>
                <th className="hidden md:table-cell">Owner</th>
                <th className="hidden md:table-cell">Anggota</th>
                <th className="hidden md:table-cell">Task</th>
                <th>Progres</th>
                <th className="hidden md:table-cell">Dibuat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, taskCount, percent, members, owner, actions }) => (
                <tr key={p.id}>
                  <td className="md:min-w-48 break-words">
                    <Link href={`/projects/${p.id}`} className="font-semibold text-brand-dark hover:text-brand-orange">{p.title}</Link>
                    <span className="md:hidden block body-sm text-slate-500">{p.ownerName} · {taskCount} task</span>
                  </td>
                  <td className="hidden md:table-cell">{owner}</td>
                  <td className="hidden md:table-cell">{members}</td>
                  <td className="hidden md:table-cell">{taskCount}</td>
                  <td className="w-24 md:w-auto md:min-w-44">
                    <span className="flex flex-col gap-1 md:flex-row md:items-center md:gap-2">
                      <span className="md:flex-1"><ProgressBar value={percent} label={p.title} /></span>
                      <span className="body-sm text-slate-500 md:w-9 md:text-right">{percent}%</span>
                    </span>
                  </td>
                  <td className="hidden md:table-cell whitespace-nowrap text-slate-500">{formatDate(p.createdAt)}</td>
                  <td className="w-16">{actions || <span className="text-slate-400">-</span>}</td>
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
          <ProjectForm project={editing === "new" ? undefined : editing} onSave={(input) => editing === "new" ? send("POST", "/api/projects", input) : send("PATCH", `/api/projects/${editing.id}`, input)} onDone={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
