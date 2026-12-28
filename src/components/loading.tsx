import { Loader2 } from "lucide-react";

/** The page-wide loader: a spinner and a label, centred, used while a page, tab or section loads for the first time. */
export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
      <Loader2 className="size-5 animate-spin text-primary" />
      {label}
    </div>
  );
}
