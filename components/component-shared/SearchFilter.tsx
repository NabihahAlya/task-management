"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import useDismissableMenu from "@/app/hooks/useDismissableMenu";

interface SearchFilterProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  activeFilters: number;
  onReset: () => void;
  children: React.ReactNode;
}

export default function SearchFilter({ value, onChange, placeholder, activeFilters, onReset, children }: SearchFilterProps) {
  const ref = useDismissableMenu();

  return (
    <div className="relative flex-1 min-w-52">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-brand-orange" />
      <input type="search" aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input-field pl-10 pr-14 py-3" />
      <details ref={ref} className="absolute right-1.5 top-1/2 -translate-y-1/2">
        <summary aria-label={`Filter, ${activeFilters} aktif`} title="Filter" className={`relative flex cursor-pointer list-none items-center rounded-lg border-l border-orange-200 p-2 transition hover:bg-brand-orange-light ${activeFilters ? "bg-brand-orange-light text-brand-orange-dark" : "text-slate-500"}`}>
          <SlidersHorizontal className="size-5" />
          {activeFilters > 0 && <span className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-brand-orange text-white body-sm inline-flex items-center justify-center">{activeFilters}</span>}
        </summary>
        <div className="card absolute right-0 z-20 mt-3 max-h-[calc(100vh-12rem)] w-64 space-y-3 overflow-y-auto p-4 shadow-xl">
          {children}
          <button type="button" disabled={!activeFilters} onClick={onReset} className="btn btn-soft btn-sm w-full">Reset filter</button>
        </div>
      </details>
    </div>
  );
}
