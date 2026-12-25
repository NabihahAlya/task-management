"use client";

import Link from "next/link";
import { useApp } from "@/components/component-shared/DummyDataStore";
import EmptyState from "@/components/component-shared/EmptyState";
import { formatDate } from "@/lib/format-date";
import PageHeader from "@/components/component-shared/PageHeader";
import ProgressBar from "@/components/component-shared/ProgressBar";
import { PriorityBadge, StatusBadge } from "@/components/component-shared/TaskBadges";
import { priorities, priorityLabel, statuses, statusLabel, TODAY } from "@/lib/mock-data";

function BarChart({ title, data }: { title: string; data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <section className="card">
      <h2 className="heading-sub mb-4">{title}</h2>
      <ul className="space-y-3">
        {data.map(({ label, value }) => (
          <li key={label} title={`${label}: ${value} task`} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 body-text">
            <span className="text-slate-600">{label}</span>
            <span className="h-3">
              <span className="anim-grow block h-full rounded-r-sm bg-brand-orange-dark" style={{ width: `${(value / max) * 100}%` }} />
            </span>
            <span className="text-right font-semibold text-brand-dark">{value}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AdminDashboard() {
  const { projects, tasks } = useApp();
  const done = tasks.filter((t) => t.status === "DONE").length;
  const late = tasks.filter((t) => t.status !== "DONE" && t.dueDate < TODAY).length;
  const upcoming = tasks
    .filter((t) => t.status !== "DONE")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const stats = [
    { label: "Project", value: projects.length },
    { label: "Total task", value: tasks.length },
    { label: "Selesai", value: done },
    { label: "Terlambat", value: late },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Ringkasan seluruh project" />

      <div className="stagger grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {stats.map((s) => (
          <div key={s.label} className="card transition hover:-translate-y-1 hover:shadow-lg">
            <p className="body-text text-slate-500">{s.label}</p>
            <p className="text-3xl font-bold text-brand-dark">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <BarChart title="Task per status" data={statuses.map((s) => ({ label: statusLabel[s], value: tasks.filter((t) => t.status === s).length }))} />
        <BarChart title="Task per prioritas" data={priorities.map((p) => ({ label: priorityLabel[p], value: tasks.filter((t) => t.priority === p).length }))} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card">
          <h2 className="heading-sub mb-4">Progres project</h2>
          <ul className="space-y-4">
            {projects.map((p) => {
              const list = tasks.filter((t) => t.projectId === p.id);
              const percent = list.length ? Math.round((list.filter((t) => t.status === "DONE").length / list.length) * 100) : 0;
              return (
                <li key={p.id} className="space-y-1">
                  <div className="flex justify-between body-text">
                    <Link href={`/projects/${p.id}`} className="font-semibold text-brand-navy hover:underline">{p.title}</Link>
                    <span className="text-slate-500">{percent}%</span>
                  </div>
                  <ProgressBar value={percent} label={p.title} />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card">
          <h2 className="heading-sub mb-4">Deadline terdekat</h2>
          {upcoming.length === 0 ? (
            <EmptyState>Tidak ada task yang menunggu.</EmptyState>
          ) : (
            <ul className="divide-y divide-orange-100">
              {upcoming.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <Link href={`/projects/${t.projectId}`} className="body-text font-semibold text-brand-dark hover:underline">{t.title}</Link>
                    <p className={`body-sm ${t.dueDate < TODAY ? "text-red-600 font-semibold" : "text-slate-500"}`}>
                      {projects.find((p) => p.id === t.projectId)?.title} · {formatDate(t.dueDate)}{t.dueDate < TODAY && " · Terlambat"}
                    </p>
                  </div>
                  <span className="flex gap-1.5"><PriorityBadge priority={t.priority} /><StatusBadge status={t.status} /></span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
