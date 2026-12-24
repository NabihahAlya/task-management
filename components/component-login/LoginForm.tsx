import { Mail, Lock } from "lucide-react";
import { InputField } from "./CardLogin";
import GoogleLoginButton from "./GoogleLoginButton";
import GithubLoginButton from "./GithubLoginButton";

export default function LoginForm({ onForgot }: { onForgot: () => void }) {
  return (
    <div className="space-y-4">
      <InputField label="Email" icon={Mail} type="email" placeholder="Masukkan email anda" />
      <InputField label="Password" icon={Lock} type="password" placeholder="••••••••" />

      <div className="flex items-center justify-between pt-1 px-1">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input type="checkbox" className="w-4 h-4 accent-brand-navy" />
          <span className="body-text font-bold text-brand-orange-dark tracking-wider">Ingat Saya</span>
        </label>
        <button type="button" onClick={onForgot} className="body-text font-bold text-brand-orange-dark hover:underline">
          Lupa Password?
        </button>
      </div>

      <button type="button" className="btn btn-primary btn-lg btn-pill w-full mt-2">Masuk</button>

      <div className="flex items-center my-4">
        <div className="flex-1 h-px bg-stone-200" />
        <span className="px-4 body-sm font-bold text-stone-400 tracking-wider uppercase">Atau</span>
        <div className="flex-1 h-px bg-stone-200" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <GoogleLoginButton />
        <GithubLoginButton />
      </div>
    </div>
  );
}
