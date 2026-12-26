import { allowedStatuses, statusLabel, type TaskStatus } from "@/lib/validation/project";

export default function StatusSelect({ task, onChange, className = "input-field" }: { task: { title: string; status: TaskStatus }; onChange: (status: TaskStatus) => void; className?: string }) {
  return (
    <select aria-label={`Status ${task.title}`} value={task.status} onChange={(e) => onChange(e.target.value as TaskStatus)} className={className}>
      {allowedStatuses(task.status).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
    </select>
  );
}
