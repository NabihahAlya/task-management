import { Suspense } from "react";
import ResetPasswordForm from "@/components/component-auth/ResetPasswordForm";

type SearchParams = PageProps<"/reset-password">["searchParams"];

async function FormWithToken({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <main className="w-full min-h-screen bg-linear-to-br from-brand-orange-light/30 to-brand-yellow-light/40 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200/40 p-6 sm:p-10">
        <div className="text-center mb-5 space-y-0.5">
          <h1 className="body-xl font-bold text-brand-dark">Buat Password Baru</h1>
          <p className="body-lg text-stone-500">Masukkan password baru untuk akun Anda.</p>
        </div>
        <Suspense fallback={<p className="text-center body-text text-stone-500">Memuat...</p>}>
          <FormWithToken searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

