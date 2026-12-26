"use client";

import { User, Mail, Phone, Lock } from "lucide-react";
import { registerSchema } from "@/lib/validation/auth";
import { FieldError, InputField } from "./CardLogin";
import { useAuthForm } from "../../app/hooks/useAuthForm";

export default function RegisterForm({ defaultEmail, onRegistered }: { defaultEmail?: string; onRegistered: () => void }) {
  const { errors, loading, formProps } = useAuthForm(registerSchema, "/api/auth/register", onRegistered);

  return (
    <form {...formProps} className="space-y-4">
      <InputField label="Nama Lengkap" name="name" icon={User} placeholder="Masukkan nama lengkap" autoComplete="name" error={errors.name?.[0]} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField label="Email" name="email" defaultValue={defaultEmail} icon={Mail} type="email" placeholder="...@gmail.com" autoComplete="email" error={errors.email?.[0]} />
        <InputField label="Nomor Telepon" name="phone" icon={Phone} type="tel" placeholder="0812..." autoComplete="tel" error={errors.phone?.[0]} />
        <InputField label="Password" name="password" icon={Lock} type="password" placeholder="••••••••" error={errors.password?.[0]} />
        <InputField label="Konfirmasi Password" name="confirmPassword" icon={Lock} type="password" placeholder="••••••••" error={errors.confirmPassword?.[0]} />
      </div>

      <div className="space-y-1">
        <label className="flex items-center gap-3 pt-1 px-1 cursor-pointer select-none">
          <input type="checkbox" name="terms" aria-invalid={!!errors.terms} aria-describedby={errors.terms ? "terms-error" : undefined} className="w-4 h-4 accent-brand-navy aria-invalid:outline-2 aria-invalid:outline-red-400" />
          <span className="body-text text-stone-700">
            Saya menyetujui <b className="text-brand-orange-dark">Terms of Service</b> dan <b className="text-brand-orange-dark">Privacy Policy</b>
          </span>
        </label>
        <FieldError id="terms-error" message={errors.terms?.[0]} />
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary btn-lg btn-pill w-full mt-2">
        Buat Akun
      </button>
    </form>
  );
}

