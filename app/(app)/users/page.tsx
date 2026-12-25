"use client";

import { useApp } from "@/components/component-shared/DummyDataStore";
import EmptyState from "@/components/component-shared/EmptyState";
import PageHeader from "@/components/component-shared/PageHeader";

export default function UsersPage() {
  const { role, meId, users, toggleAdmin } = useApp();
  if (role !== "ADMIN") return <EmptyState>Halaman ini hanya untuk Admin.</EmptyState>;

  return (
    <>
      <PageHeader title="Kelola Pengguna" subtitle={`${users.length} pengguna terdaftar`} />
      <div className="card overflow-x-auto p-0">
        <table className="data-table">
          <thead>
            <tr>{["Nama", "Email", "Peran", "Aksi"].map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-semibold whitespace-nowrap">{u.name}</td>
                <td className="text-slate-500">{u.email}</td>
                <td><span className={`badge ${u.isAdmin ? "badge-review" : "badge-todo"}`}>{u.isAdmin ? "Admin" : "Member"}</span></td>
                <td>
                  {u.id === meId ? (
                    <span className="body-sm text-slate-400">Akun Anda</span>
                  ) : (
                    <button type="button" onClick={() => confirm(`Jadikan ${u.name} sebagai ${u.isAdmin ? "Member" : "Admin"}?`) && toggleAdmin(u.id)} className="btn btn-outline btn-sm whitespace-nowrap">{u.isAdmin ? "Jadikan Member" : "Jadikan Admin"}</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
