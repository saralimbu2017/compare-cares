import type React from "react";

interface TextFieldProps {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  error?: string;
}

export function TextField({
  id,
  label,
  type = "text",
  autoComplete,
  inputRef,
  error,
}: TextFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        type={type}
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
