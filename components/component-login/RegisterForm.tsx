import { User, Mail, Phone, Lock } from "lucide-react";
import { InputField } from "./CardLogin";

export default function RegisterForm() {
  return (
    <div className="space-y-4">
      <InputField label="Nama Lengkap" icon={User} placeholder="Masukkan nama lengkap" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField label="Email" icon={Mail} type="email" placeholder="...@gmail.com" />
        <InputField label="Nomor Telepon" icon={Phone} type="tel" placeholder="0812..." />
        <InputField label="Password" icon={Lock} type="password" placeholder="••••••••" />
        <InputField label="Konfirmasi Password" icon={Lock} type="password" placeholder="••••••••" />
      </div>

      <label className="flex items-center gap-3 pt-1 px-1 cursor-pointer select-none">
        <input type="checkbox" className="w-4 h-4 accent-brand-navy" />
        <span className="body-text text-stone-700">
          Saya menyetujui <b className="text-brand-orange-dark">Terms of Service</b> dan <b className="text-brand-orange-dark">Privacy Policy</b>
        </span>
      </label>

      <button type="button" className="btn btn-primary btn-lg btn-pill w-full mt-2">Buat Akun</button>
    </div>
  );
}
