export function Field({ label, error, children }) {
  return (
    <label className="block space-y-2 text-sm font-bold text-ink">
      <span>{label}</span>
      {children}
      {error && <span className="block text-xs text-coral">{error}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-ink/10 bg-white px-3 py-2 text-sm outline-none ring-moss/20 transition focus:border-moss focus:ring-4";
