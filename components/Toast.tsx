"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";

type ToastType = "error" | "success" | "info";

interface ToastOptions {
  type?: ToastType;
  title: string;
  messages?: string[];
}

const styles = {
  error: { icon: CircleAlert, bar: "bg-red-500", badge: "bg-red-50 text-red-600" },
  success: { icon: CircleCheck, bar: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-600" },
  info: { icon: Info, bar: "bg-brand-orange", badge: "bg-brand-orange-light text-brand-orange-dark" },
};

const DURATION = 6000;

const ToastContext = createContext<((options: ToastOptions) => void) | null>(null);

export function useToast() {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast harus dipakai di dalam ToastProvider");
  return showToast;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<(ToastOptions & { id: number }) | null>(null);
  const [paused, setPaused] = useState(false);

  // Toast baru menggantikan yang lama supaya tidak menumpuk
  const showToast = useCallback((options: ToastOptions) => {
    setPaused(false);
    setToast({ ...options, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast || paused) return;
    const timer = setTimeout(() => setToast(null), DURATION);
    return () => clearTimeout(timer);
  }, [toast, paused]);

  const { icon: Icon, bar, badge } = styles[toast?.type ?? "error"];

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div aria-live="polite" className="fixed z-50 top-4 inset-x-4 sm:left-auto sm:right-6 sm:top-6 sm:w-96 pointer-events-none">
        {toast && (
          <div
            key={toast.id}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="pointer-events-auto relative flex gap-3 overflow-hidden rounded-2xl border border-orange-100 bg-white p-4 pl-5 shadow-xl animate-fade-in motion-reduce:animate-none"
          >
            <span className={`absolute inset-y-0 left-0 w-1.5 ${bar}`} />
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${badge}`}>
              <Icon className="size-5" />
            </span>
            <div className="flex-1 space-y-1">
              <p className="body-lg font-bold text-brand-dark">{toast.title}</p>
              {toast.messages && (
                <ul className="space-y-0.5 body-text text-stone-600">
                  {toast.messages.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              )}
            </div>
            <button type="button" aria-label="Tutup notifikasi" onClick={() => setToast(null)} className="self-start text-stone-400 hover:text-stone-600">
              <X className="size-4" />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
