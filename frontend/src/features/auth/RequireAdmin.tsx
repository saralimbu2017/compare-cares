import type { ReactNode } from "react";
import { NotFoundPage } from "../../pages/not-found/NotFoundPage";
import { useCurrentUser } from "./useCurrentUser";

interface RequireAdminProps {
  children: ReactNode;
}

export function RequireAdmin({ children }: RequireAdminProps) {
  const { data: user, isPending } = useCurrentUser();

  if (isPending) {
    return (
      <p className="sr-only" role="status">
        Loading…
      </p>
    );
  }

  if (user?.account_type !== "admin") {
    return <NotFoundPage />;
  }

  return <>{children}</>;
}
