import { Mail } from "lucide-react";
import { InputField } from "./CardLogin";

export default function ResetForm() {
  return (
    <div className="space-y-4">
      <InputField label="Email" icon={Mail} type="email" placeholder="Masukkan email anda" />
      <button type="button" className="btn btn-primary btn-lg btn-pill w-full mt-2">Reset Sekarang</button>
    </div>
  );
}
