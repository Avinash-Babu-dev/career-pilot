import { Loader2 } from "lucide-react";

export function LoadingState({ label = "Loading" }) {
  return (
    <div className="flex min-h-32 items-center justify-center gap-2 text-sm font-bold text-ink/60">
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}
    </div>
  );
}
