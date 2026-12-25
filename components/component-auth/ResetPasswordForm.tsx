"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { resetPasswordSchema } from "@/lib/validation/auth";
import { InputField } from "./CardLogin";
import { useAuthForm } from "../../app/hooks/useAuthForm";

export default function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const { errors, loading, formProps } = useAuthForm(resetPasswordSchema, "/api/auth/reset-password", () => router.push("/login"));

  return (
    <form {...formProps} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <InputField label="Password Baru" name="password" icon={Lock} type="password" placeholder="••••••••" error={errors.password?.[0]} />
      <InputField label="Konfirmasi Password" name="confirmPassword" icon={Lock} type="password" placeholder="••••••••" error={errors.confirmPassword?.[0]} />
      <button type="submit" disabled={loading} className="btn btn-primary btn-lg btn-pill w-full mt-2">Simpan Password</button>
      <p className="text-center body-text">
        <Link href="/login" className="font-bold text-brand-navy hover:underline">Kembali ke Halaman Login</Link>
      </p>
    </form>
  );
}
