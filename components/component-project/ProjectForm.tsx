"use client";

import { useState } from "react";
import { projectSchema, type ProjectInput } from "@/lib/validation/project";
import { getFieldErrors, type FieldErrors } from "@/lib/validation/auth";
import FormField from "@/components/component-shared/FormField";

interface Props {
  project?: { title: string; description: string };
  onSave: (input: ProjectInput) => void;
  onDone: () => void;
}

export default function ProjectForm({ project, onSave, onDone }: Props) {
  const [errors, setErrors] = useState<FieldErrors>({});

  function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = projectSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!result.success) return setErrors(getFieldErrors(result.error));
    onSave(result.data);
    onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Nama project" error={errors.title?.[0]}>
        <input type="text" name="title" defaultValue={project?.title} placeholder="Contoh: Website Toko Online" className="input-field" />
      </FormField>
      <FormField label="Deskripsi (opsional)" error={errors.description?.[0]}>
        <textarea name="description" rows={5} defaultValue={project?.description} placeholder="Tujuan project dan arahan untuk anggota..." className="input-field" />
      </FormField>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onDone} className="btn btn-outline">Batal</button>
        <button type="submit" className="btn btn-primary">{project ? "Simpan" : "Tambah Project"}</button>
      </div>
    </form>
  );
}
