"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLInputElement>("[data-autofocus]")?.select();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} onCancel={onClose} aria-label={title} className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-3xl p-0 shadow-2xl open:flex backdrop:bg-brand-dark/40">
      <div className="flex shrink-0 items-center justify-between px-6 pt-6 pb-4">
        <h2 className="heading-section">{title}</h2>
        <button type="button" aria-label="Tutup" onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="size-5" /></button>
      </div>
      <div className="mb-3 mr-1 min-h-0 overflow-y-auto pb-3 pl-6 pr-5 [scrollbar-width:thin]">{children}</div>
    </dialog>
  );
}
