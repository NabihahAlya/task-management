"use client";

import { useState } from "react";
import type { LogRow } from "@/lib/services/user";
import FormField from "@/components/component-shared/FormField";
import EmptyState from "@/components/component-shared/EmptyState";
import { formatDate } from "@/lib/format-date";
import PageHeader from "@/components/component-shared/PageHeader";
import SearchFilter from "@/components/component-shared/SearchFilter";

const actionLabel: Record<string, string> = {
  CREATE_PROJECT: "Buat project", UPDATE_PROJECT: "Ubah project",
  ADD_MEMBER: "Tambah anggota", REMOVE_MEMBER: "Keluarkan anggota",
  UPDATE_CATEGORY: "Ubah kategori", DELETE_CATEGORY: "Hapus kategori", DELETE_PROJECT: "Hapus project", DELETE_FILE: "Hapus file",
  INVITE_MEMBER: "Undang anggota",
  CREATE_TASK: "Buat task", UPDATE_TASK: "Ubah task", DELETE_TASK: "Hapus task",
  UPDATE_STATUS: "Ubah status", UPDATE_RESULT: "Catatan hasil", UPLOAD_FILE: "Unggah file",
};

export default function LogList({ logs }: { logs: LogRow[] }) {
  const [project, setProject] = useState("");
  const [action, setAction] = useState("");
  const [search, setSearch] = useState("");

  const projects = [...new Set(logs.map((l) => l.project))];
  const actions = [...new Set(logs.map((l) => l.action))];

  const filtered = logs.filter((l) =>
    (!project || l.project === project) &&
    (!action || l.action === action) &&
    `${l.userName} ${l.description}`.toLowerCase().includes(search.toLowerCase()));

  // Di HP log dikelompokkan per tanggal agar tanggal tidak diulang di setiap kartu
  const byDate = new Map<string, LogRow[]>();
  for (const l of filtered) byDate.set(formatDate(l.date), [...(byDate.get(formatDate(l.date)) ?? []), l]);

  return (
    <>
      <PageHeader title="Log Aktivitas" subtitle="Riwayat perubahan pada project" />
      <div className="flex mb-4">
        <SearchFilter value={search} onChange={setSearch} placeholder="Cari pengguna atau aktivitas..." activeFilters={[project, action].filter(Boolean).length} onReset={() => { setProject(""); setAction(""); }}>
          <FormField label="Project">
            <select value={project} onChange={(e) => setProject(e.target.value)} className="input-field">
              <option value="">Semua project</option>
              {projects.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </FormField>
          <FormField label="Aksi">
            <select value={action} onChange={(e) => setAction(e.target.value)} className="input-field">
              <option value="">Semua aksi</option>
              {actions.map((a) => <option key={a} value={a}>{actionLabel[a] ?? a}</option>)}
            </select>
          </FormField>
        </SearchFilter>
      </div>

      {filtered.length === 0 ? (
        <EmptyState>Tidak ada log yang cocok.</EmptyState>
      ) : (
        <>
        <div className="space-y-5 md:hidden">
          {[...byDate].map(([date, items]) => (
            <section key={date} className="space-y-2">
              <h2 className="body-sm font-bold text-slate-500">{date}</h2>
              <ul className="space-y-2">
                {items.map((l) => (
                  <li key={l.id} className="card space-y-1.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="body-text font-bold text-brand-dark truncate">{l.userName}</span>
                      <span className="badge badge-todo shrink-0">{actionLabel[l.action] ?? l.action}</span>
                    </div>
                    <p className="body-text text-slate-700 break-words">{l.description}</p>
                    <p className="body-sm text-slate-400">{l.project}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="card hidden md:block overflow-x-auto p-0">
          <table className="data-table">
            <thead>
              <tr>{["Tanggal", "Pengguna", "Project", "Aksi", "Keterangan"].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap text-slate-500">{formatDate(l.date)}</td>
                  <td className="font-semibold">{l.userName}</td>
                  <td className="md:whitespace-nowrap">{l.project}</td>
                  <td><span className="badge badge-todo whitespace-nowrap">{actionLabel[l.action] ?? l.action}</span></td>
                  <td className="md:min-w-56">{l.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </>
  );
}
