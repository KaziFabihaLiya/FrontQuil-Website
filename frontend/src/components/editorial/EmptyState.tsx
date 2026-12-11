import React from "react";
import { Button } from "@/components/ui/Button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-surface-soft px-6 py-10 text-center">
      <h3 className="font-serif text-xl font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <div className="mt-5">
          <Button href={actionHref} variant="outline">
            {actionLabel}
          </Button>
        </div>
      ) : actionLabel && onAction ? (
        <div className="mt-5">
          <Button type="button" onClick={onAction} variant="outline">
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
