"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const INTERVAL = 10_000;

/** Mengambil ulang data secara berkala dan saat tab dibuka lagi, supaya perubahan dari pengguna lain ikut tampil */
export default function useAutoRefresh(isAdmin: boolean) {
  const router = useRouter();

  useEffect(() => {
    let checking = false;

    async function refresh() {
      if (document.visibilityState !== "visible" || checking) return;
      checking = true;
      try {
        const response = await fetch("/api/users", { cache: "no-store" });
        const changed = response.status === 401 || (response.ok && (await response.json()).isAdmin !== isAdmin);
        if (changed) window.location.reload();
        else router.refresh();
      } catch {
      } finally {
        checking = false;
      }
    }

    const timer = setInterval(refresh, INTERVAL);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [router, isAdmin]);
}

