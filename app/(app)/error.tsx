"use client";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="card mx-auto mt-10 max-w-md text-center space-y-3">
      <h2 className="heading-section">Terjadi kesalahan</h2>
      <p className="body-text text-slate-500">Halaman gagal dimuat. Silakan coba lagi.</p>
      <button type="button" onClick={() => retry()} className="btn btn-primary">Coba lagi</button>
    </div>
  );
}
