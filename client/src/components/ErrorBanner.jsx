export function ErrorBanner({ error }) {
  if (!error) return null;
  return <div className="rounded-md border border-coral/20 bg-coral/10 px-4 py-3 text-sm font-semibold text-coral">{error}</div>;
}
