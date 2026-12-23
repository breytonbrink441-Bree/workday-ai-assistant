import { AlertCircle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ErrorAlert({ message, onRetry }: { message: string; onRetry?: (() => void) | undefined }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-foreground"
    >
      <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
      <p className="min-w-0 flex-1 basis-48">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="bg-card">
          <RotateCcw /> Try again
        </Button>
      )}
    </div>
  );
}
