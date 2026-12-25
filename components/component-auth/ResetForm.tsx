"use client";

import { Mail } from "lucide-react";
import { forgotPasswordSchema } from "@/lib/validation/auth";
import { InputField } from "./CardLogin";
import { useAuthForm } from "../../app/hooks/useAuthForm";

export default function ResetForm() {
  const { errors, loading, formProps } = useAuthForm(forgotPasswordSchema, "/api/auth/forgot-password");

  return (
    <form {...formProps} className="space-y-4">
      <InputField label="Email" name="email" icon={Mail} type="email" placeholder="Masukkan email anda" autoComplete="email" error={errors.email?.[0]} />
      <button type="submit" disabled={loading} className="btn btn-primary btn-lg btn-pill w-full mt-2">
        Reset Sekarang
      </button>
    </form>
  );
}

