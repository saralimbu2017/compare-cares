import type React from "react";

interface TextFieldProps {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  inputMode?: React.InputHTMLAttributes<HTMLInputElement>["inputMode"];
  hint?: string;
  autoComplete?: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  error?: string;
}

export function TextField({
  id,
  label,
  type = "text",
  inputMode,
  hint,
  autoComplete,
  inputRef,
  error,
}: TextFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="mb-1 text-sm text-muted">
          {hint}
        </p>
      )}
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        ref={inputRef}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className="block w-full rounded-lg border border-field px-3 py-[11px] text-base text-ink"
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
