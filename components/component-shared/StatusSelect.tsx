import { allowedStatuses, statusLabel, type Task, type TaskStatus } from "@/lib/mock-data";

export default function StatusSelect({ task, onChange, className = "input-field" }: { task: Task; onChange: (status: TaskStatus) => void; className?: string }) {
  return (
    <select aria-label={`Status ${task.title}`} value={task.status} onChange={(e) => onChange(e.target.value as TaskStatus)} className={className}>
      {allowedStatuses(task.status).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
    </select>
  );
}
