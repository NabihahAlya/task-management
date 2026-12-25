"use client";

import { useState } from "react";
import { useApp } from "@/components/component-shared/DummyDataStore";
import FormField from "@/components/component-shared/FormField";
import EmptyState from "@/components/component-shared/EmptyState";
import { formatDate } from "@/lib/format-date";
import PageHeader from "@/components/component-shared/PageHeader";
import SearchFilter from "@/components/component-shared/SearchFilter";

const actionLabel: Record<string, string> = {
  CREATE_PROJECT: "Buat project", UPDATE_PROJECT: "Ubah project",
  ADD_MEMBER: "Tambah anggota", REMOVE_MEMBER: "Keluarkan anggota",
  CREATE_TASK: "Buat task", UPDATE_TASK: "Ubah task", DELETE_TASK: "Hapus task",
  UPDATE_STATUS: "Ubah status", UPDATE_RESULT: "Catatan hasil", UPLOAD_FILE: "Unggah file",
};

export default function LogsPage() {
  const { role, logs, projects, userName } = useApp();
  const [projectId, setProjectId] = useState("");
  const [action, setAction] = useState("");
  const [search, setSearch] = useState("");

  if (role !== "ADMIN") return <EmptyState>Halaman ini hanya untuk Admin.</EmptyState>;

  const actions = [...new Set(logs.map((l) => l.action))];

  const filtered = [...logs].sort((a, b) => b.date.localeCompare(a.date)).filter((l) =>
    (!projectId || l.projectId === projectId) &&
    (!action || l.action === action) &&
    `${userName(l.userId)} ${l.description}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <PageHeader title="Log Aktivitas" subtitle="Riwayat perubahan pada project" />
      <div className="flex mb-4">
        <SearchFilter value={search} onChange={setSearch} placeholder="Cari pengguna atau aktivitas..." activeFilters={[projectId, action].filter(Boolean).length} onReset={() => { setProjectId(""); setAction(""); }}>
          <FormField label="Project">
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="input-field">
              <option value="">Semua project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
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
        <div className="card overflow-x-auto p-0">
          <table className="data-table">
            <thead>
              <tr>{["Tanggal", "Pengguna", "Project", "Aksi", "Keterangan"].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap text-slate-500">{formatDate(l.date)}</td>
                  <td className="whitespace-nowrap font-semibold">{userName(l.userId)}</td>
                  <td className="whitespace-nowrap">{projects.find((p) => p.id === l.projectId)?.title ?? "-"}</td>
                  <td><span className="badge badge-todo whitespace-nowrap">{actionLabel[l.action] ?? l.action}</span></td>
                  <td className="min-w-56">{l.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
