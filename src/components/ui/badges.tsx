"use client";

import type { EvaluationStatus, UxMaturity } from "@/lib/domain/types";
import { MATURITY_LABELS, STATUS_LABELS } from "@/lib/domain/types";

export function MaturityBadge({ maturity }: { maturity: UxMaturity }) {
  const styles: Record<UxMaturity, string> = {
    emerging: "border-warning/40 bg-warning-soft text-warning",
    "battle-tested": "border-accent/40 bg-accent-soft text-accent",
    evolving: "border-violet/40 bg-violet-soft text-violet",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${styles[maturity]}`}
    >
      {MATURITY_LABELS[maturity]}
    </span>
  );
}

export function StatusBadge({ status }: { status: EvaluationStatus }) {
  const styles: Record<EvaluationStatus, string> = {
    new: "border-info/40 bg-info/10 text-info",
    evaluating: "border-violet/40 bg-violet-soft text-violet",
    adopt: "border-accent/45 bg-accent-soft text-accent",
    watch: "border-warning/40 bg-warning-soft text-warning",
    dismissed: "border-border-strong bg-surface-3 text-muted",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${styles[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
