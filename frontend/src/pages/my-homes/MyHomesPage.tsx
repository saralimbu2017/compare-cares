import { Navigate, useLocation } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { listMyHomes } from "../../api/client";
import { SiteFooter } from "../../components/site-footer/SiteFooter";
import { SiteHeader } from "../../components/site-header/SiteHeader";
import { useCurrentUser } from "../../features/auth/useCurrentUser";

export function MyHomesPage() {
  const { pathname } = useLocation();
  const { data: user, isPending: userPending } = useCurrentUser();
  const { data: homes } = useQuery({
    queryKey: ["my-homes"],
    queryFn: listMyHomes,
    enabled: !!user,
  });

  if (!userPending && !user) {
    return (
      <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />
    );
  }

  return (
    <>
      <title>My home | Compare Cares</title>
      <SiteHeader currentPath="/my-homes" />
      <main id="main" className="mx-auto max-w-[1200px] px-4 py-12 lg:px-6">
        <h1 className="mb-8 font-display text-2xl font-bold text-ink">
          My home Approval
        </h1>
        {homes && homes.length > 0 ? (
          <ul className="flex flex-col gap-4">
            {homes.map((home) => (
              <li
                key={home.id}
                className="rounded-xl border border-line bg-white p-6"
              >
                <p className="font-semibold text-ink">{home.name}</p>
                <p className="mt-1 text-sm text-muted capitalize">
                  {home.status}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          homes !== undefined && (
            <p className="text-muted">You have not added a home yet.</p>
          )
        )}
      </main>
      <SiteFooter />
    </>
  );
}
