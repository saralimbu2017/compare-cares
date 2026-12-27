import { useState } from "react";
import type React from "react";

interface PasswordFieldProps {
  id: string;
  label: string;
  hint?: string;
  autoComplete?: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  error?: string;
}

export function PasswordField({
  id,
  label,
  hint,
  autoComplete,
  inputRef,
  error,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="mb-6">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="mb-1 text-sm text-muted">
          {hint}
        </p>
      )}
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          ref={inputRef}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className="block w-full rounded-lg border border-field px-3 py-[11px] text-base text-ink"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 flex min-h-11 items-center px-3 text-sm text-action"
        >
          <span className="sr-only">{visible ? "Hide" : "Show"} password</span>
          <span aria-hidden="true">{visible ? "Hide" : "Show"}</span>
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
