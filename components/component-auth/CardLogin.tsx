"use client";

import { useState } from "react";
import Image from "next/image";
import { CircleAlert, Eye, EyeOff, type LucideIcon } from "lucide-react";

export type AuthMode = "login" | "register" | "forgot";

interface CardLoginProps {
  children: React.ReactNode;
  mode: AuthMode;
  setMode: (mode: AuthMode) => void;
  leftTitle: string;
  leftSubtitle: string;
  rightTitle: string;
  rightSubtitle: string;
}

const ease = "duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]";

export default function CardLogin({ children, mode, setMode, leftTitle, leftSubtitle, rightTitle, rightSubtitle }: CardLoginProps) {
  const isRegister = mode === "register";

  return (
    <div className="relative w-full max-w-287.5 lg:min-h-160 bg-white rounded-3xl shadow-2xl border border-stone-200/40 flex flex-col lg:flex-row overflow-hidden my-auto perspective-[2000px]">
      <div className={`w-full lg:w-137 p-6 sm:p-8 lg:p-12 relative lg:absolute lg:inset-y-0 z-10 lg:shadow-[0_0_40px_rgb(0_0_0/0.08)] bg-linear-to-br from-brand-orange-light/30 to-brand-yellow-light/40 flex flex-col justify-between overflow-hidden border-stone-100 transition-[left] motion-reduce:transition-none ${ease} ${isRegister ? "lg:left-[calc(100%-34.25rem)] lg:border-l" : "lg:left-0 lg:border-r"}`}>
        <Image src="https://images.unsplash.com/photo-1586473219010-2ffc57b0d282?q=80&w=1200&auto=format&fit=crop" alt="Ilustrasi menulis catatan tugas" fill sizes="(min-width: 1024px) 548px, 100vw" loading="eager" className="object-cover opacity-30 pointer-events-none" />
        <div key={mode} className="relative z-10 space-y-3 lg:space-y-4 lg:mt-8 animate-fade-in motion-reduce:animate-none">
          <h2 className="text-2xl lg:text-3xl font-bold text-brand-dark leading-tight whitespace-pre-line">{leftTitle}</h2>
          <p className="hidden lg:block body-text text-stone-600 leading-relaxed max-w-sm">{leftSubtitle}</p>
        </div>

        <div className="relative z-10 hidden lg:flex items-center gap-2 mt-12">
          {[!isRegister, isRegister].map((active, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all ${active ? "w-8 bg-brand-orange" : "w-4 bg-brand-navy/30"}`} />
          ))}
        </div>
      </div>

      <div key={mode} className={`flex-1 px-5 sm:px-8 lg:px-12 flex flex-col bg-white backface-hidden animate-page-flip [animation-delay:350ms] motion-reduce:animate-none transition-[margin] motion-reduce:transition-none ${ease} ${isRegister ? "lg:mr-137 origin-right [--flip-from:30deg]" : "lg:ml-137 origin-left"} ${mode === "forgot" ? "py-8 lg:pt-24 lg:pb-10" : "py-5"}`}>
        {mode !== "forgot" && (
          <div className="flex gap-8 border-b border-stone-200/60 mb-5">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`pb-2 body-lg font-semibold border-b-2 -mb-px transition-colors ${mode === tab ? "text-brand-orange border-brand-orange" : "text-stone-400 border-transparent hover:text-stone-600"}`}
              >
                {tab === "login" ? "Login" : "Daftar"}
              </button>
            ))}
          </div>
        )}

        <div className="text-center mb-4 space-y-0.5">
          <p className="body-xl font-bold text-brand-dark">{rightTitle}</p>
          <p className="body-lg text-stone-500">{rightSubtitle}</p>
        </div>

        <div className="flex flex-col gap-3">{children}</div>
      </div>
    </div>
  );
}

interface InputFieldProps {
  label: string;
  name: string;
  icon: LucideIcon;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  autoComplete?: string;
  error?: string;
}

export function InputField({ label, name, icon: Icon, type = "text", placeholder, defaultValue, autoComplete, error }: InputFieldProps) {
  const errorId = `${name}-error`;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const EyeIcon = visible ? EyeOff : Eye;

  return (
    <div className="space-y-1">
    <label className="block space-y-1">
      <span className="block body-sm font-bold text-stone-700 uppercase tracking-wider">{label}</span>
      <span className="relative block">
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
        <input
          name={name}
          type={isPassword && visible ? "text" : type}
          placeholder={placeholder}
          defaultValue={defaultValue}
          autoComplete={autoComplete ?? (isPassword ? "new-password" : "off")}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={`w-full pl-12 ${isPassword ? "pr-12" : "pr-4"} py-3.5 bg-red-50/50 border ${error ? "border-red-400" : "border-stone-200/60"} rounded-3xl body-lg text-stone-700 outline-none focus:ring-2 focus:ring-brand-orange-light/50 transition-all`}
        />
        {isPassword && (
          <button type="button" onClick={() => setVisible(!visible)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
            <EyeIcon className="w-5 h-5" />
          </button>
        )}
      </span>
    </label>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="flex items-start gap-1.5 px-2 body-sm font-medium text-red-600">
      <CircleAlert className="size-3.5 shrink-0 mt-px" />
      {message}
    </p>
  );
}
