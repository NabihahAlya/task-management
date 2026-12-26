import { priorityLabel, statusLabel, type TaskPriority, type TaskStatus } from "@/lib/validation/project";

const statusClass: Record<TaskStatus, string> = { TODO: "badge-todo", IN_PROGRESS: "badge-in-progress", DONE: "badge-done" };
const priorityClass: Record<TaskPriority, string> = { LOW: "badge-low", MEDIUM: "badge-medium", HIGH: "badge-high" };

export const StatusBadge = ({ status }: { status: TaskStatus }) => <span className={`badge ${statusClass[status]}`}>{statusLabel[status]}</span>;
export const PriorityBadge = ({ priority }: { priority: TaskPriority }) => <span className={`badge ${priorityClass[priority]}`}>{priorityLabel[priority]}</span>;
