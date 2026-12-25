export default function FormField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block body-sm font-bold text-slate-600 uppercase tracking-wider">{label}</span>
      {children}
      {error && <span role="alert" className="block body-sm font-medium text-red-600">{error}</span>}
    </label>
  );
}
