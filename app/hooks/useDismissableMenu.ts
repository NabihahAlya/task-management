"use client";

import { useEffect, useRef } from "react";

/** <details> yang tertutup saat klik di luar atau tekan Escape */
export default function useDismissableMenu() {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function close(event: PointerEvent | KeyboardEvent) {
      const menu = ref.current;
      if (!menu?.open) return;
      const dismiss = event instanceof KeyboardEvent ? event.key === "Escape" : !menu.contains(event.target as Node);
      if (dismiss) menu.open = false;
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return ref;
}
