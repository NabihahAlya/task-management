"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

/** Memanggil API, menampilkan hasilnya, lalu memuat ulang data halaman. true = berhasil. */
export default function useApi() {
  const showToast = useToast();
  const router = useRouter();

  return async function send(method: "POST" | "PATCH" | "DELETE", url: string, body?: object) {
    const form = body instanceof FormData;
    try {
      const response = await fetch(url, {
        method,
        headers: form ? undefined : { "Content-Type": "application/json" },
        body: form ? body : body && JSON.stringify(body),
      });
      const { message } = await response.json();
      showToast({ type: response.ok ? "success" : "error", title: message });
      if (response.ok) router.refresh();
      return response.ok;
    } catch {
      showToast({ type: "error", title: "Gagal terhubung ke server" });
      return false;
    }
  };
}
