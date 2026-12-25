"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { statuses, statusLabel, TODAY, type Category, type Task, type TaskStatus } from "@/lib/mock-data";
import TaskCard from "@/components/component-task/TaskCard";
import { useApp } from "@/components/component-shared/DummyDataStore";

export type SortBy = "priority" | "date";

const LIMIT = 3;
const rank = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const columnClass: Record<TaskStatus, string> = {
  TODO: "bg-slate-50 border-slate-400",
  IN_PROGRESS: "bg-amber-50 border-amber-400",
  DONE: "bg-emerald-50 border-emerald-500",
};

function sortTasks(tasks: Task[], status: TaskStatus, sortBy: SortBy) {
  return [...tasks].sort((a, b) => {
    if (status === "DONE") return b.dueDate.localeCompare(a.dueDate);
    const byDate = a.dueDate.localeCompare(b.dueDate);
    const byPriority = rank[a.priority] - rank[b.priority];
    return sortBy === "priority" ? byPriority || byDate : byDate || byPriority;
  });
}

function Column({ status, tasks, onEdit }: { status: TaskStatus; tasks: Task[]; onEdit: (task: Task) => void }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? tasks : tasks.slice(0, LIMIT);

  return (
    <div className={`rounded-xl border-t-4 p-2.5 space-y-2.5 ${columnClass[status]}`}>
      <h3 className="flex items-center justify-between px-1 body-text font-bold text-brand-dark">
        {statusLabel[status]}
        <span className="rounded-full bg-white px-2 body-sm text-slate-500">{tasks.length}</span>
      </h3>
      {shown.map((t) => <TaskCard key={t.id} task={t} onEdit={() => onEdit(t)} />)}
      {tasks.length === 0 && <p className="py-3 text-center body-sm text-slate-400">Belum ada task</p>}
      {tasks.length > LIMIT && (
        <button type="button" onClick={() => setExpanded(!expanded)} className="w-full rounded-lg py-1.5 body-sm font-bold text-slate-500 hover:bg-white">
          {expanded ? "Tampilkan lebih sedikit" : `+ ${tasks.length - LIMIT} task lagi`}
        </button>
      )}
    </div>
  );
}

interface Props {
  category: Category;
  all: Task[];
  visible: Task[];
  status: string;
  sortBy: SortBy;
  forceOpen: boolean;
  manage: boolean;
  onEdit: (task: Task) => void;
}

export default function CategoryBoard({ category, all, visible, status, sortBy, forceOpen, manage, onEdit }: Props) {
  const { renameCategory, deleteCategory } = useApp();
  const done = all.filter((t) => t.status === "DONE").length;
  const unfinished = all.filter((t) => t.status !== "DONE");
  const high = unfinished.filter((t) => t.priority === "HIGH").length;
  const late = unfinished.filter((t) => t.dueDate < TODAY).length;

  const [toggled, setToggled] = useState<boolean | null>(null);
  const open = forceOpen || (toggled ?? unfinished.length > 0);
  const Chevron = open ? ChevronDown : ChevronRight;

  return (
    <section className="card p-0 overflow-hidden">
      <div className="flex items-center">
      <h2 className="flex-1 min-w-0">
        <button type="button" aria-expanded={open} onClick={() => setToggled(!open)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-left hover:bg-brand-yellow-light/30">
          <Chevron className="size-5 text-brand-orange" />
          <span className="heading-sub">{category.name}</span>
          <span className="body-sm text-slate-500">{done} dari {all.length} selesai</span>
          <span className="ml-auto flex gap-1.5">
            {high > 0 && <span className="badge badge-high">{high} High</span>}
            {late > 0 && <span className="badge badge-urgent">{late} terlambat</span>}
          </span>
        </button>
      </h2>
        {manage && (
          <span className="flex gap-2 pr-4 text-slate-400">
            <button type="button" aria-label={`Ganti nama kategori ${category.name}`} onClick={() => { const name = prompt("Nama kategori", category.name)?.trim(); if (name) renameCategory(category.id, name); }} className="hover:text-brand-orange"><Pencil className="size-4" /></button>
            <button type="button" aria-label={`Hapus kategori ${category.name}`} onClick={() => confirm(`Hapus kategori ${category.name} beserta semua task-nya?`) && deleteCategory(category.id)} className="hover:text-red-600"><Trash2 className="size-4" /></button>
          </span>
        )}
      </div>

      {open && (
        <div className="anim-in grid md:grid-cols-3 gap-3 items-start border-t border-orange-200 p-3">
          {statuses.filter((s) => !status || s === status).map((s) => (
            <Column key={s} status={s} tasks={sortTasks(visible.filter((t) => t.status === s), s, sortBy)} onEdit={onEdit} />
          ))}
        </div>
      )}
    </section>
  );
}
