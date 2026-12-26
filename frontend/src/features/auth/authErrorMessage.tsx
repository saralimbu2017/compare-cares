import type { ReactNode } from "react";

export function authErrorMessage(message: string): ReactNode {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mb-6 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger"
    >
      {message}
    </p>
  );
}
