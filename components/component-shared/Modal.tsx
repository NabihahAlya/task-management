"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} onCancel={onClose} aria-label={title} className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl p-0 shadow-2xl backdrop:bg-brand-dark/40">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="heading-section">{title}</h2>
          <button type="button" aria-label="Tutup" onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="size-5" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
