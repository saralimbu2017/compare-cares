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
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="mb-6">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
        {label}
        {hint && (
          <span className="ml-1 font-normal text-muted">({hint})</span>
        )}
      </label>
      <input
        id={id}
        type="password"
        autoComplete={autoComplete}
        ref={inputRef}
        aria-describedby={errorId}
        aria-invalid={error ? true : undefined}
        className="block w-full rounded-lg border border-field px-3 py-3 text-sm text-ink"
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
