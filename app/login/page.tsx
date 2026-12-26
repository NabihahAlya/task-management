"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/Toast";
import CardLogin, { type AuthMode } from "@/components/component-auth/CardLogin";
import LoginForm from "@/components/component-auth/LoginForm";
import RegisterForm from "@/components/component-auth/RegisterForm";
import ResetForm from "@/components/component-auth/ResetForm";

const content = {
  login: {
    leftTitle: "Selamat Datang",
    leftSubtitle: "Masuk untuk melanjutkan mengatur tugas Anda. Kerjakan dan bagi tugas tim dengan cepat dan efektif.",
    rightTitle: "Selamat Datang",
    rightSubtitle: "Silakan masuk untuk melanjutkan.",
  },
  register: {
    leftTitle: "Kolaborasi Tugas\nuntuk Segala Aktivitas.",
    leftSubtitle: "Mulai kolaborasi untuk menciptakan project yang sukses. Awali dengan membuat akun baru dan nikmati kemudahan mengatur tugas Anda.",
    rightTitle: "Buat Akun Baru",
    rightSubtitle: "Lengkapi data diri Anda untuk memulai.",
  },
  forgot: {
    leftTitle: "Jangan Khawatir, Kami Siap Membantu.",
    leftSubtitle: "Kami akan membantu Anda mendapatkan akses kembali dengan aman dan cepat.",
    rightTitle: "Reset Password",
    rightSubtitle: "Masukkan email Anda untuk menerima tautan pemulihan.",
  },
};

const linkClass = "font-bold text-brand-navy hover:underline";

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const showToast = useToast();
  const [invitedEmail, setInvitedEmail] = useState("");

  useEffect(() => {
    const email = new URLSearchParams(window.location.search).get("email");
    if (!email) return;
    const timer = setTimeout(() => setInvitedEmail(email));
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (!error) return;
    showToast({
      type: "error",
      title: error === "OAuthAccountNotLinked" ? "Email ini sudah terdaftar. Masuk dengan email dan password." : "Login gagal, silakan coba lagi",
    });
    window.history.replaceState(null, "", window.location.pathname);
  }, [showToast]);

  return (
    <main className="w-full min-h-screen bg-linear-to-br from-brand-orange-light/30 to-brand-yellow-light/40 flex items-center justify-center p-4 sm:p-6">
      <CardLogin mode={mode} setMode={setMode} {...content[mode]}>
        {mode === "login" && <LoginForm defaultEmail={invitedEmail} onForgot={() => setMode("forgot")} />}
        {mode === "register" && <RegisterForm defaultEmail={invitedEmail} onRegistered={() => setMode("login")} />}
        {mode === "forgot" && <ResetForm />}

        {mode === "login" && (
          <p className="text-center mt-4 body-text text-stone-600">
            Belum punya akun?{" "}
            <button type="button" onClick={() => setMode("register")} className={linkClass}>
              Daftar sekarang
            </button>
          </p>
        )}
        {mode === "forgot" && (
          <p className="text-center mt-4 body-text">
            <button type="button" onClick={() => setMode("login")} className={linkClass}>
              Kembali ke Halaman Login
            </button>
          </p>
        )}
      </CardLogin>
    </main>
  );
}

