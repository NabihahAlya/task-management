"use client";

import { Suspense, useState } from "react";
import LoginForm from "@/components/component-login/LoginForm";
import RegForm from "@/components/component-login/RegisterForm";
import ResetForm from "@/components/component-login/ResetForm";
import AuthCardLayout from "@/components/component-login/CardLogin";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");

  if (mode === "login") {
    return (
      <div className="w-full min-h-screen bg-linear-to-br from-brand-orange-light/30 to-brand-yellow-light/40 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
        <AuthCardLayout
          mode={mode}
          setMode={setMode}
          dotIndex={1}
          leftTitle={"Selamat Datang\nKembali di Onetix"}
          leftSubtitle="Masuk untuk melanjutkan pencarian ruang terbaik Anda. Dari gedung pertemuan hingga arena olahraga, wujudkan setiap rencana Anda dengan akses reservasi yang lebih mudah dan cepat."
          rightTitle="Selamat Datang"
          rightSubtitle="Silakan masuk untuk melanjutkan sesi Anda."
        >
          <Suspense fallback={null}>
            <LoginForm setMode={setMode} />
          </Suspense>

          <div className="w-full text-center mt-4 body-text text-stone-600">
            Belum punya akun?{" "}
            <button onClick={() => setMode("register")} className="font-bold text-brand-navy hover:underline">
              Daftar sekarang
            </button>
          </div>
        </AuthCardLayout>
      </div>
    );
  }

  if (mode === "register") {
    return (
      <div className="w-full min-h-screen bg-linear-to-br from-brand-orange-light/30 to-brand-yellow-light/40 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
        <AuthCardLayout
          mode={mode}
          setMode={setMode}
          dotIndex={2}
          leftTitle={"Solusi Ruang\nuntuk Segala Aktivitas."}
          leftSubtitle="Mulai perjalanan Anda bersama Onetix. Temukan dan sewa venue terbaik dengan proses yang cepat dan transparan."
          rightTitle="Buat Akun Baru"
          rightSubtitle="Lengkapi data diri Anda untuk memulai."
        >
          <RegForm />
        </AuthCardLayout>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-linear-to-br from-brand-orange-light/30 to-brand-yellow-light/40 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <AuthCardLayout
        mode={mode}
        setMode={setMode}
        dotIndex={3}
        leftTitle={"Jangan Khawatir, Kami Siap Membantu."}
        leftSubtitle="Kami akan membantu Anda mendapatkan akses kembali dengan aman dan cepat."
        rightTitle="Reset Password"
        rightSubtitle="Masukkan email Anda untuk menerima tautan pemulihan."
      >
        <ResetForm />

        <div className="w-full text-center mt-4 body-text text-stone-600">
          <button onClick={() => setMode("login")} className="font-bold text-brand-navy hover:underline">
            Kembali ke Halaman Login
          </button>
        </div>
      </AuthCardLayout>
    </div>
  );
}
