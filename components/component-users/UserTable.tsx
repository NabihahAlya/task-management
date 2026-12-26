"use client";

import { Trash2 } from "lucide-react";
import useApi from "@/app/hooks/useApi";
import { useDialog } from "@/components/component-shared/Dialog";
import type { UserRow } from "@/lib/services/user";
import PageHeader from "@/components/component-shared/PageHeader";
import Avatar from "@/components/component-shared/Avatar";

export default function UserTable({ users, meId }: { users: UserRow[]; meId: string }) {
  const send = useApi();
  const { confirm } = useDialog();

  // Dipakai tabel (desktop) dan kartu (HP)
  const badge = (u: UserRow) => <span className={`badge ${u.isAdmin ? "badge-review" : "badge-todo"}`}>{u.isAdmin ? "Admin" : "Member"}</span>;
  const actions = (u: UserRow) => u.id === meId ? (
    <span className="body-sm text-slate-400">Akun Anda</span>
  ) : (
    <span className="flex items-center gap-3">
      <button type="button" onClick={async () => (await confirm(`Jadikan ${u.name} sebagai ${u.isAdmin ? "Member" : "Admin"}?`)) && send("PATCH", "/api/users", { id: u.id, isAdmin: !u.isAdmin })} className="btn btn-outline btn-sm whitespace-nowrap">{u.isAdmin ? "Jadikan Member" : "Jadikan Admin"}</button>
      <button type="button" aria-label={`Hapus ${u.name}`} title="Hapus pengguna" onClick={async () => (await confirm(`Hapus pengguna ${u.name}? Akun ini tidak bisa login lagi.`)) && send("DELETE", `/api/users?id=${u.id}`)} className="text-red-500 hover:text-red-700"><Trash2 className="size-4" /></button>
    </span>
  );

  return (
    <>
      <PageHeader title="Kelola Pengguna" subtitle={`${users.length} pengguna terdaftar`} />
      <ul className="space-y-3 md:hidden">
        {users.map((u) => (
          <li key={u.id} className="card space-y-3 p-4">
            <div className="flex items-center gap-3">
              <Avatar name={u.name} image={u.image} className="size-10" />
              <span className="flex-1 min-w-0">
                <span className="block body-text font-bold text-brand-dark truncate">{u.name}</span>
                <span className="block body-sm text-slate-500 break-all">{u.email}</span>
              </span>
              {badge(u)}
            </div>
            <div className="flex justify-end border-t border-orange-100 pt-3">{actions(u)}</div>
          </li>
        ))}
      </ul>

      <div className="card hidden md:block overflow-x-auto p-0">
        <table className="data-table">
          <thead>
            <tr>{["Nama", "Email", "Peran", "Aksi"].map((h) => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-semibold whitespace-nowrap">{u.name}</td>
                <td className="text-slate-500">{u.email}</td>
                <td>{badge(u)}</td>
                <td>{actions(u)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
