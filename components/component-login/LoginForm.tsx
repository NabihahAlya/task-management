"use client";

import { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import GoogleLoginButton from "@/components/component-login/GoogleLoginButton";
import GithubLoginButton from "@/components/component-login/GithubLoginButton";

interface LoginFormProps {
  setMode: (mode: "login" | "register" | "forgot") => void;
}

const LoginForm = ({ setMode }: LoginFormProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg] = useState("");
  const [isLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
      {errorMsg && <div data-cy="error-message" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 body-text rounded-xl text-center">{errorMsg}</div>}

      <div className="space-y-1">
        <label className="block body-sm font-bold text-stone-700 uppercase tracking-wider">Email</label>
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
          <input
            data-cy="input-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-red-50/50 border border-stone-200/60 rounded-3xl body-lg text-stone-700 outline-none focus:ring-2 focus:ring-brand-orange-light/50 transition-all"
            placeholder="Masukkan email anda"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block body-sm font-bold text-stone-700 uppercase tracking-wider">Password</label>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
          <input
            data-cy="input-password"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-12 pr-12 py-3.5 bg-red-50/50 border border-stone-200/60 rounded-3xl body-lg text-stone-700 outline-none focus:ring-2 focus:ring-brand-orange-light/50 transition-all"
            placeholder="••••••••"
          />
          <button data-cy="btn-toggle-password" type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors focus:outline-none">
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1 px-1">
        <label className="flex items-center space-x-2 cursor-pointer select-none">
          <input data-cy="checkbox-remember-me" type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="w-4 h-4 rounded border-stone-300 text-brand-navy focus:ring-brand-orange-light accent-brand-navy" />
          <span className="body-text font-bold text-brand-orange-dark tracking-wider">Ingat Saya</span>
        </label>
        <button data-cy="btn-forgot-password" type="button" onClick={() => setMode("forgot")} className="body-text font-bold text-brand-orange-dark hover:underline cursor-pointer focus:outline-none">
          Lupa Password?
        </button>
      </div>

      <button
        data-cy="btn-submit-login"
        type="submit"
        disabled={isLoading}
        className="btn btn-primary btn-lg btn-pill w-full mt-2"
      >
        {isLoading ? "Memproses..." : "Masuk"}
      </button>

      <div className="w-full flex items-center my-4">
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
};

export default LoginForm;