"use client";

import { useState } from "react";
import useApi from "@/app/hooks/useApi";
import FormField from "@/components/component-shared/FormField";
import FileFields, { saveFileChanges, type EditableFile } from "@/components/component-task/FileFields";
import { checkAttachment } from "@/lib/validation/project";

interface Props {
  taskId: string;
  result: string;
  files: EditableFile[];
  assigned: boolean;
  onDone: () => void;
}

export default function ResultForm({ taskId, result, files, assigned, onDone }: Props) {
  const send = useApi();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const url = `/api/tasks/${taskId}`;

  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get("file");
    const added = file instanceof File && file.size > 0 ? file : undefined;
    const fileError = added && checkAttachment(added);
    if (fileError) return setError(fileError);

    setSaving(true);
    const note = String(data.get("result") ?? "").trim();
    if (assigned && note !== result && !(await send("PATCH", url, { result: note }))) return setSaving(false);
    await saveFileChanges(send, taskId, files, data);
    if (added) {
      const form = new FormData();
      form.set("file", added);
      form.set("isResult", "true");
      if (!(await send("POST", url, form))) return setSaving(false);
    }
    onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {assigned && (
        <FormField label="Catatan hasil">
          <textarea name="result" rows={5} defaultValue={result} placeholder="Tulis hasil pekerjaan, catatan, atau tautan..." className="input-field" />
        </FormField>
      )}
      <FileFields files={files} inputName="file" error={error} canAdd={assigned} />
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onDone} className="btn btn-outline">Batal</button>
        <button type="submit" disabled={saving} className="btn btn-primary">Simpan</button>
      </div>
    </form>
  );
}
