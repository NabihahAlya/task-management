"use client";

import { useState, useSyncExternalStore } from "react";
import { ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { statuses, statusLabel, type TaskStatus } from "@/lib/validation/project";
import type { TaskItem as Task } from "@/lib/services/project";
import TaskCard from "@/components/component-task/TaskCard";
import useApi from "@/app/hooks/useApi";
import { useDialog } from "@/components/component-shared/Dialog";

export type SortBy = "priority" | "date";

const LIMIT = 3;
const rank = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const columnClass: Record<TaskStatus, string> = {
  TODO: "bg-slate-50 border-slate-400",
  IN_PROGRESS: "bg-amber-50 border-amber-400",
  DONE: "bg-emerald-50 border-emerald-500",
};

const MOBILE = "(max-width: 767px)";
function useIsMobile() {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(MOBILE);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(MOBILE).matches,
    () => false,
  );
}

function sortTasks(tasks: Task[], status: TaskStatus, sortBy: SortBy) {
  return [...tasks].sort((a, b) => {
    if (status === "DONE") return b.dueDate.localeCompare(a.dueDate);
    const byDate = a.dueDate.localeCompare(b.dueDate);
    const byPriority = rank[a.priority] - rank[b.priority];
    return sortBy === "priority" ? byPriority || byDate : byDate || byPriority;
  });
}

function Column({ status, tasks, active, onEdit }: { status: TaskStatus; tasks: Task[]; active: boolean; onEdit: (task: Task) => void }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? tasks : tasks.slice(0, LIMIT);

  return (
    <div className={`${active ? "" : "max-md:hidden"} rounded-xl border-t-4 p-2.5 space-y-2.5 ${columnClass[status]}`}>
      <h3 className="max-md:hidden flex items-center justify-between px-1 body-text font-bold text-brand-dark">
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
  category: { id: string; name: string };
  projectId: string;
  all: Task[];
  visible: Task[];
  status: string;
  sortBy: SortBy;
  forceOpen: boolean;
  manage: boolean;
  first: boolean;
  onEdit: (task: Task) => void;
}

export default function CategoryBoard({ category, projectId, all, visible, status, sortBy, forceOpen, manage, first, onEdit }: Props) {
  const send = useApi();
  const { confirm, prompt } = useDialog();
  const url = `/api/projects/${projectId}`;
  const done = all.filter((t) => t.status === "DONE").length;
  const unfinished = all.filter((t) => t.status !== "DONE");
  const high = unfinished.filter((t) => t.priority === "HIGH").length;
  const late = unfinished.filter((t) => t.late).length;

  const [toggled, setToggled] = useState<boolean | null>(null);
  const mobile = useIsMobile();
  const open = forceOpen || (toggled ?? (unfinished.length > 0 && (!mobile || first)));
  const shownStatuses = statuses.filter((s) => !status || s === status);
  const [picked, setPicked] = useState<TaskStatus | null>(null);
  const tab = picked && shownStatuses.includes(picked) ? picked : shownStatuses.find((s) => visible.some((t) => t.status === s)) ?? shownStatuses[0];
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
            <button type="button" aria-label={`Ganti nama kategori ${category.name}`} onClick={async () => { const name = (await prompt("Nama kategori", category.name))?.trim(); if (name) send("PATCH", url, { categoryId: category.id, name }); }} className="text-brand-orange hover:text-brand-orange-dark"><Pencil className="size-4" /></button>
            <button type="button" aria-label={`Hapus kategori ${category.name}`} onClick={async () => (await confirm(`Hapus kategori ${category.name} beserta semua task-nya?`)) && send("DELETE", `${url}?category=${category.id}`)} className="text-red-500 hover:text-red-700"><Trash2 className="size-4" /></button>
          </span>
        )}
      </div>

      {open && (
        <div className="anim-in grid grid-cols-1 md:grid-cols-3 gap-3 items-start border-t border-orange-200 p-3">
          <div className="md:hidden flex gap-1 rounded-xl bg-slate-100 p-1">
            {shownStatuses.map((s) => (
              <button key={s} type="button" aria-pressed={s === tab} onClick={() => setPicked(s)} className={`flex-1 min-w-0 rounded-lg px-1 py-2 body-sm font-bold ${s === tab ? "bg-white text-brand-dark shadow-xs" : "text-slate-500"}`}>
                {statusLabel[s]} ({visible.filter((t) => t.status === s).length})
              </button>
            ))}
          </div>
          {shownStatuses.map((s) => (
            <Column key={s} active={s === tab} status={s} tasks={sortTasks(visible.filter((t) => t.status === s), s, sortBy)} onEdit={onEdit} />
          ))}
        </div>
      )}
    </section>
  );
}
