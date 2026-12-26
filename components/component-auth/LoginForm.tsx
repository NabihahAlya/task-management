"use client";

import { useRouter } from "next/navigation";
import { Mail, Lock } from "lucide-react";
import { loginSchema } from "@/lib/validation/auth";
import { InputField } from "./CardLogin";
import GoogleLoginButton from "./GoogleLoginButton";
import GithubLoginButton from "./GithubLoginButton";
import { useAuthForm } from "../../app/hooks/useAuthForm";

export default function LoginForm({ defaultEmail, onForgot }: { defaultEmail?: string; onForgot: () => void }) {
  const router = useRouter();
  const { errors, loading, formProps } = useAuthForm(loginSchema, "/api/auth/login", () => router.push("/dashboard"));

  return (
    <form {...formProps} className="space-y-4">
      <InputField label="Email" name="email" defaultValue={defaultEmail} icon={Mail} type="email" placeholder="Masukkan email anda" error={errors.email?.[0]} />
      <InputField label="Password" name="password" icon={Lock} type="password" placeholder="••••••••" error={errors.password?.[0]} />

      <div className="flex items-center justify-between pt-1 px-1">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input type="checkbox" name="rememberMe" className="w-4 h-4 accent-brand-navy" />
          <span className="body-text font-bold text-brand-orange-dark tracking-wider">Ingat Saya</span>
        </label>
        <button type="button" onClick={onForgot} className="body-text font-bold text-brand-orange-dark hover:underline">
          Lupa Password?
        </button>
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary btn-lg btn-pill w-full mt-2">
        Masuk
      </button>

      <div className="flex items-center my-4">
        <div className="flex-1 h-px bg-stone-200" />
        <span className="px-4 body-sm font-bold text-stone-400 tracking-wider uppercase">Atau</span>
        <div className="flex-1 h-px bg-stone-200" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <GoogleLoginButton />
        <GithubLoginButton />
      </div>
    </form>
  );
}

