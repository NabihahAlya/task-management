"use client";

import { useState } from "react";
import { allowedStatuses, checkAttachment, priorities, priorityLabel, statusLabel, taskSchema } from "@/lib/validation/project";
import type { TaskItem } from "@/lib/services/project";
import { getFieldErrors, type FieldErrors } from "@/lib/validation/auth";
import useApi from "@/app/hooks/useApi";
import FileFields, { saveFileChanges } from "@/components/component-task/FileFields";
import FormField from "@/components/component-shared/FormField";

interface Props {
  task?: TaskItem;
  projectId: string;
  categories: { id: string; name: string }[];
  members: { id: string; name: string }[];
  onDone: () => void;
}

export default function TaskForm({ task, projectId, categories, members, onDone }: Props) {
  const send = useApi();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [newCategory, setNewCategory] = useState(false);

  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get("attachment");
    const attachment = file instanceof File && file.size > 0 ? file : undefined;
    const fileError = attachment && checkAttachment(attachment);

    const result = taskSchema(task?.dueDate).safeParse(Object.fromEntries(data));
    if (!result.success || fileError) {
      return setErrors({ ...(result.success ? {} : getFieldErrors(result.error)), attachment: fileError ? [fileError] : undefined });
    }
    if (!attachment) data.delete("attachment");
    setSaving(true);
    if (!(await send(task ? "PATCH" : "POST", task ? `/api/tasks/${task.id}` : "/api/tasks", data))) return setSaving(false);
    if (task) await saveFileChanges(send, task.id, task.documents, data);
    onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Judul task" error={errors.title?.[0]}>
        <input type="text" name="title" defaultValue={task?.title} placeholder="Contoh: Desain halaman beranda" className="input-field" />
      </FormField>
      <FormField label="Deskripsi" error={errors.description?.[0]}>
        <textarea name="description" rows={3} defaultValue={task?.description} placeholder="Jelaskan langkah pengerjaan dan hasil yang diserahkan..." className="input-field" />
      </FormField>
      <input type="hidden" name="projectId" value={projectId} />
      <div className="grid sm:grid-cols-2 gap-4">
        <FormField label="Kategori" error={errors.category?.[0]}>
          {newCategory ? (
            <span className="flex gap-2">
              <input autoFocus type="text" name="category" placeholder="Nama kategori baru" className="input-field min-w-0" />
              <button type="button" onClick={() => setNewCategory(false)} className="btn btn-outline btn-sm">Batal</button>
            </span>
          ) : (
            <select name="category" defaultValue={task?.category ?? ""} onChange={(e) => e.target.value === "__new" && setNewCategory(true)} className="input-field">
              <option value="">Pilih kategori</option>
              {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              <option value="__new">+ Kategori baru</option>
            </select>
          )}
        </FormField>
        <FormField label="Penanggung jawab" error={errors.assigneeId?.[0]}>
          <select name="assigneeId" defaultValue={task?.assigneeId ?? ""} className="input-field">
            <option value="">Pilih anggota</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </FormField>
        <FormField label="Deadline" error={errors.dueDate?.[0]}>
          <input type="date" name="dueDate" defaultValue={task?.dueDate} className="input-field" />
        </FormField>
        <FormField label="Prioritas">
          <select name="priority" defaultValue={task?.priority ?? "MEDIUM"} className="input-field">
            {priorities.map((p) => <option key={p} value={p}>{priorityLabel[p]}</option>)}
          </select>
        </FormField>
      </div>
      {task ? (
        <FormField label="Status">
          <select name="status" defaultValue={task.status} className="input-field">
            {allowedStatuses(task.status).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
          </select>
        </FormField>
      ) : (
        // Task baru selalu mulai dari To Do
        <input type="hidden" name="status" value="TODO" />
      )}
      <FileFields files={task?.documents ?? []} inputName="attachment" error={errors.attachment?.[0]} />
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onDone} className="btn btn-outline">Batal</button>
        <button type="submit" disabled={saving} className="btn btn-primary">{task ? "Simpan" : "Tambah Task"}</button>
      </div>
    </form>
  );
}
