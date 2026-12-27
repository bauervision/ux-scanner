"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

interface InlineConfirmButtonProps {
  label?: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  disabled?: boolean;
  compact?: boolean;
  ariaLabel?: string;
}

/**
 * Layout-stable inline two-step destructive confirmation control.
 * Never opens a confirmation modal or native browser dialog.
 */
export function InlineConfirmButton({
  label = "Delete",
  confirmLabel = "Confirm",
  onConfirm,
  disabled = false,
  compact = false,
  ariaLabel,
}: InlineConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setArmed(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [armed]);

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setArmed(false);
    }
  }

  return (
    <div
      className={`inline-flex items-center justify-end gap-1.5 ${compact ? "min-w-[118px]" : "min-w-[144px]"}`}
    >
      {armed ? (
        <>
          <button
            type="button"
            disabled={busy}
            onClick={() => setArmed(false)}
            className="rounded-md border border-border bg-surface-2 px-2 py-1 text-xs text-muted transition hover:border-border-strong hover:text-text"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleConfirm()}
            className="rounded-md border border-danger/50 bg-danger-soft px-2.5 py-1 text-xs font-medium text-danger transition hover:bg-danger/25"
          >
            {busy ? "..." : confirmLabel}
          </button>
        </>
      ) : (
        <button
          type="button"
          disabled={disabled}
          aria-label={ariaLabel || label}
          onClick={() => setArmed(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2.5 py-1 text-xs text-muted transition hover:border-danger/45 hover:text-danger disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {!compact && <span>{label}</span>}
        </button>
      )}
    </div>
  );
}
