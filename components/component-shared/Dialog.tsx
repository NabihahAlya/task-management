"use client";

import { createContext, useContext, useState } from "react";
import Modal from "./Modal";

interface Request {
  message: string;
  value?: string;
  resolve: (answer: string | null) => void;
}

const DialogContext = createContext<{
  confirm: (message: string) => Promise<boolean>;
  prompt: (label: string, value: string) => Promise<string | null>;
} | null>(null);

export function useDialog() {
  const dialog = useContext(DialogContext);
  if (!dialog) throw new Error("useDialog harus dipakai di dalam DialogProvider");
  return dialog;
}

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);

  const ask = (message: string, value?: string) => new Promise<string | null>((resolve) => setRequest({ message, value, resolve }));
  const dialog = {
    confirm: async (message: string) => (await ask(message)) !== null,
    prompt: ask,
  };

  function answer(result: string | null) {
    request?.resolve(result);
    setRequest(null);
  }

  const asksText = request?.value !== undefined;
  const action = asksText ? "Simpan" : request?.message.split(" ")[0];

  return (
    <DialogContext.Provider value={dialog}>
      {children}
      {request && (
        <Modal title={asksText ? request.message : "Konfirmasi"} onClose={() => answer(null)}>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); answer(String(new FormData(e.currentTarget).get("value") ?? "")); }}>
            {asksText
              ? <input name="value" data-autofocus aria-label={request.message} defaultValue={request.value} className="input-field" />
              : <p className="body-lg text-slate-700 break-words">{request.message}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => answer(null)} className="btn btn-outline">Batal</button>
              <button type="submit" className="btn btn-primary">{action}</button>
            </div>
          </form>
        </Modal>
      )}
    </DialogContext.Provider>
  );
}
