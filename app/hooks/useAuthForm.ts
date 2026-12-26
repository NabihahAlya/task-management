"use client";

import { useState } from "react";
import type { z } from "zod";
import { useToast } from "@/components/Toast";
import { getFieldErrors, type FieldErrors } from "@/lib/validation/auth";

/** Validasi Zod di browser dulu, lalu kirim ke server yang memvalidasi ulang. */
export function useAuthForm(schema: z.ZodType, endpoint: string, onSuccess?: () => void) {
  const showToast = useToast();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const values: Record<string, string | boolean> = {};
    for (const element of event.currentTarget.elements) {
      if (element instanceof HTMLInputElement && element.name) {
        values[element.name] = element.type === "checkbox" ? element.checked : element.value;
      }
    }

    const result = schema.safeParse(values);
    if (!result.success) {
      const fieldErrors = getFieldErrors(result.error);
      if (fieldErrors.token) showToast({ type: "error", title: fieldErrors.token[0] });
      return setErrors(fieldErrors);
    }

    setErrors({});
    setLoading(true);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const body = await response.json();

      if (response.status === 422) return setErrors(body.errors);

      showToast({ type: response.ok ? "success" : "error", title: body.message });
      if (response.ok) onSuccess?.();
    } catch {
      showToast({ type: "error", title: "Gagal terhubung ke server" });
    } finally {
      setLoading(false);
    }
  }

  // Tanda merah hilang begitu field diperbaiki
  function onInput(event: React.InputEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  }

  return { errors, loading, formProps: { method: "post", onSubmit, onInput, noValidate: true } };
}

