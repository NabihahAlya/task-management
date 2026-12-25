"use client";

import { useApp } from "@/components/component-shared/DummyDataStore";
import { roleLabel, type Role } from "@/lib/mock-data";

// Hanya untuk mencoba tampilan tiap peran; hapus saat peran sudah dari database
export default function RolePreview() {
  const { role, setRole } = useApp();
  return (
    <label className="flex items-center gap-2 body-sm font-bold text-slate-500">
      <span className="hidden sm:inline">Pratinjau</span>
      <select aria-label="Pratinjau sebagai" value={role} onChange={(e) => setRole(e.target.value as Role)} className="input-field w-auto py-1.5">
        {Object.entries(roleLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
}
