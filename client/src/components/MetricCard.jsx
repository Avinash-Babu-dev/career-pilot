export function MetricCard({ label, value, note }) {
  return (
    <div className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
      <p className="text-xs font-black uppercase tracking-wide text-ink/50">{label}</p>
      <p className="mt-2 text-3xl font-black text-ink">{value}</p>
      {note && <p className="mt-1 text-sm text-ink/60">{note}</p>}
    </div>
  );
}
