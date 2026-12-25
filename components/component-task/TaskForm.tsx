"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { allowedStatuses, priorities, priorityLabel, statusLabel, type Task } from "@/lib/mock-data";
import { ATTACHMENT_ACCEPT, checkAttachment, taskSchema } from "@/lib/validation/project";
import { getFieldErrors, type FieldErrors } from "@/lib/validation/auth";
import { useApp } from "@/components/component-shared/DummyDataStore";
import FormField from "@/components/component-shared/FormField";

export default function TaskForm({ task, projectId, onDone }: { task?: Task; projectId: string; onDone: () => void }) {
  const { projects, categories, saveTask, userName } = useApp();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [fileName, setFileName] = useState("");
  const [newCategory, setNewCategory] = useState(false);
  // Kategori dan penanggung jawab mengikuti project tempat task berada
  const project = projects.find((p) => p.id === projectId);
  const projectCategories = categories.filter((c) => c.projectId === projectId);

  function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get("attachment");
    const attachment = file instanceof File && file.size > 0 ? file : undefined;
    const fileError = attachment && checkAttachment(attachment);

    const result = taskSchema(task?.dueDate).safeParse(Object.fromEntries(data));
    if (!result.success || fileError) {
      return setErrors({ ...(result.success ? {} : getFieldErrors(result.error)), attachment: fileError ? [fileError] : undefined });
    }
    saveTask(result.data, task?.id, attachment);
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
            <select name="category" defaultValue={projectCategories.find((c) => c.id === task?.categoryId)?.name ?? ""} onChange={(e) => e.target.value === "__new" && setNewCategory(true)} className="input-field">
              <option value="">Pilih kategori</option>
              {projectCategories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              <option value="__new">+ Kategori baru</option>
            </select>
          )}
        </FormField>
        <FormField label="Penanggung jawab" error={errors.assigneeId?.[0]}>
          <select name="assigneeId" defaultValue={task?.assigneeId ?? ""} className="input-field">
            <option value="">Pilih anggota</option>
            {project?.memberIds.map((id) => <option key={id} value={id}>{userName(id)}</option>)}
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
      <div className="space-y-1">
        <span className="block body-sm font-bold text-slate-600 uppercase tracking-wider">Lampiran (opsional)</span>
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-orange-300 bg-brand-orange-light/30 p-4 text-center hover:bg-brand-orange-light/60 focus-within:border-brand-orange">
          <Upload className="size-6 text-brand-orange" />
          <span className="body-text font-semibold text-brand-dark break-all">{fileName || "Klik untuk memilih file"}</span>
          <span className="body-sm text-slate-500">PDF, PNG, JPG, atau DOCX, maksimal 2 MB</span>
          <input type="file" name="attachment" accept={ATTACHMENT_ACCEPT} onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} className="sr-only" />
        </label>
        {errors.attachment && <span role="alert" className="block body-sm font-medium text-red-600">{errors.attachment[0]}</span>}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onDone} className="btn btn-outline">Batal</button>
        <button type="submit" className="btn btn-primary">{task ? "Simpan" : "Tambah Task"}</button>
      </div>
    </form>
  );
}
