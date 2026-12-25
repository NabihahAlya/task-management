export default function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} title={`${label}: ${value}%`} className="h-2 rounded-full bg-brand-orange-light overflow-hidden">
      <div className="h-full rounded-full bg-brand-orange-dark transition-[width] duration-700" style={{ width: `${value}%` }} />
    </div>
  );
}
