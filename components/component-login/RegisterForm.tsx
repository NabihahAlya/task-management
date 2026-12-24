"use client";
import { useState } from "react";
import { User, Mail, Phone, Lock, Eye, EyeOff } from "lucide-react";

interface InviteRegistration {
  token: string;
  name: string;
  email: string;
}

const RegisterForm = ({ invite }: { invite?: InviteRegistration }) => {
  const [namaLengkap, setNamaLengkap] = useState(invite?.name || "");
  const [email, setEmail] = useState(invite?.email || "");
  const [noTelp, setNoTelp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <form onSubmit={handleRegister} className="space-y-4">
      <div className="space-y-1">
        <label className="block body-sm font-bold text-stone-700 uppercase tracking-wider">Nama Lengkap</label>
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
          <input
            type="text"
            required
            minLength={3}
            value={namaLengkap}
            onChange={(e) => setNamaLengkap(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-red-50/50 border border-stone-200/60 rounded-3xl body-lg text-stone-700 outline-none focus:ring-2 focus:ring-brand-orange-light/50 transition-all"
            placeholder="Masukkan nama lengkap"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="block body-sm font-bold text-stone-700 uppercase tracking-wider">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input
              type="email"
              required
              readOnly={Boolean(invite)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-red-50/50 border border-stone-200/60 rounded-3xl body-lg text-stone-700 outline-none focus:ring-2 focus:ring-brand-orange-light/50 transition-all"
              placeholder="...@gmail.com"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block body-sm font-bold text-stone-700 uppercase tracking-wider">Nomor Telepon</label>
          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input
              type="tel"
              required={!invite}
              value={noTelp}
              onChange={(e) => setNoTelp(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-red-50/50 border border-stone-200/60 rounded-3xl body-lg text-stone-700 outline-none focus:ring-2 focus:ring-brand-orange-light/50 transition-all"
              placeholder="0812..."
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="block body-sm font-bold text-stone-700 uppercase tracking-wider">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-12 py-3.5 bg-red-50/50 border border-stone-200/60 rounded-3xl body-lg text-stone-700 outline-none focus:ring-2 focus:ring-brand-orange-light/50 transition-all"
              placeholder="••••••••"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors focus:outline-none">
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block body-sm font-bold text-stone-700 uppercase tracking-wider">Konfirmasi Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input
              type={showConfirmPassword ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full pl-12 pr-12 py-3.5 bg-red-50/50 border border-stone-200/60 rounded-3xl body-lg text-stone-700 outline-none focus:ring-2 focus:ring-brand-orange-light/50 transition-all"
              placeholder="••••••••"
            />
            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors focus:outline-none">
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-start pt-1 px-1">
        <label className="flex items-center space-x-3 cursor-pointer select-none">
          <input type="checkbox" required checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="w-4 h-4 rounded border-stone-300 text-brand-navy focus:ring-brand-orange-light accent-brand-navy mt-0.5" />
          <span className="body-text font-normal text-stone-700">
            Saya menyetujui <span className="font-bold text-brand-orange-dark hover:underline">Terms of Service</span> dan <span className="font-bold text-brand-orange-dark hover:underline">Privacy Policy</span>
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="btn btn-primary btn-lg btn-pill w-full mt-2"
      >
        {isLoading ? "Memproses..." : invite ? "Aktifkan Akun" : "Buat Akun"}
      </button>
    </form>
  );
};

export default RegisterForm;
