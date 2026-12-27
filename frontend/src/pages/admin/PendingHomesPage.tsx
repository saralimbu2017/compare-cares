import { type ReactNode, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { HomeListing } from "../../api/client";
import { ApiError, reviewHome } from "../../api/client";
import { Button } from "../../components/button";
import { SiteFooter } from "../../components/site-footer/SiteFooter";
import { SiteHeader } from "../../components/site-header/SiteHeader";
import { RequireAdmin } from "../../features/auth/RequireAdmin";
import { usePendingHomes } from "../../features/admin/usePendingHomes";
import { formatMoney } from "../../lib/formatMoney";
import { SUBURBS } from "../../lib/suburbs";

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type Decision = "approved" | "rejected";

interface HomeCardProps {
  home: HomeListing;
  onDecided: (id: number, decision: Decision) => void;
}

function HomeCard({ home, onDecided }: HomeCardProps) {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const queryClient = useQueryClient();

  const inSuburbs = (SUBURBS as readonly string[]).includes(home.suburb);

  async function decide(decision: Decision) {
    if (isSending) return;
    setIsSending(true);
    setError("");
    try {
      await reviewHome(home.id, decision);
      await queryClient.invalidateQueries({ queryKey: ["facilities"] });
      onDecided(home.id, decision);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <article className="rounded-xl border border-line p-4">
      <h2 className="mb-1 font-display text-lg font-bold text-ink">
        {home.name}
      </h2>
      {home.street_address && (
        <p className="mb-1 text-sm text-muted">{home.street_address}</p>
      )}
      <p className="mb-1 text-sm text-muted">{home.suburb}</p>
      {home.contact_email && (
        <p className="mb-1 text-sm text-muted">{home.contact_email}</p>
      )}
      <p className="mb-1 text-sm text-muted">{formatMoney(home.cost_cents)}</p>
      {home.services.length > 0 && (
        <p className="mb-1 text-sm text-muted">{home.services.join(", ")}</p>
      )}
      <p className="mb-3 text-sm text-muted">
        Sent {formatDate(home.submitted_at)}
      </p>
      {!inSuburbs && (
        <p className="mb-3 rounded-lg border border-notice-line bg-notice px-3 py-2 text-sm text-notice-ink">
          This suburb isn&apos;t in the search list yet, so families won&apos;t
          find this home.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          variant="primary"
          disabled={isSending}
          aria-label={`Approve ${home.name}`}
          onClick={() => void decide("approved")}
        >
          Approve
        </Button>
        <Button
          variant="outline"
          disabled={isSending}
          aria-label={`Reject ${home.name}`}
          onClick={() => void decide("rejected")}
        >
          Reject
        </Button>
      </div>
    </article>
  );
}

interface DecisionMessageProps {
  home: HomeListing;
  decision: Decision;
  onChangeDecision: (id: number, decision: Decision) => void;
}

function DecisionMessage({
  home,
  decision,
  onChangeDecision,
}: DecisionMessageProps) {
  const msgRef = useRef<HTMLParagraphElement>(null);
  const queryClient = useQueryClient();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    msgRef.current?.focus();
  }, [decision]);

  async function changeDecision(newDecision: Decision) {
    if (isSending) return;
    setIsSending(true);
    setError("");
    try {
      await reviewHome(home.id, newDecision);
      await queryClient.invalidateQueries({ queryKey: ["facilities"] });
      onChangeDecision(home.id, newDecision);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  const isApproved = decision === "approved";

  return (
    <div className="rounded-xl border border-line p-4">
      <p
        ref={msgRef}
        tabIndex={-1}
        className="mb-3 text-sm font-semibold text-ink"
      >
        {isApproved
          ? `${home.name} is approved. Families can now see it.`
          : `${home.name} is rejected. Families can't see it.`}
      </p>
      {error && (
        <p role="alert" className="mb-3 text-sm text-danger">
          {error}
        </p>
      )}
      <Button
        variant="outline"
        disabled={isSending}
        onClick={() =>
          void changeDecision(isApproved ? "rejected" : "approved")
        }
      >
        {isApproved ? "Reject instead" : "Approve instead"}
      </Button>
    </div>
  );
}

interface HomeRowState {
  home: HomeListing;
  decision: Decision | null;
}

function PendingHomesList({ homes }: { homes: HomeListing[] }) {
  const sorted = [...homes].sort(
    (a, b) =>
      new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime(),
  );

  const [rows, setRows] = useState<HomeRowState[]>(() =>
    sorted.map((home) => ({ home, decision: null })),
  );

  function handleDecided(id: number, decision: Decision) {
    setRows((prev) =>
      prev.map((row) => (row.home.id === id ? { ...row, decision } : row)),
    );
  }

  if (rows.length === 0) {
    return <p className="text-muted">No homes are waiting.</p>;
  }

  return (
    <ul className="space-y-4">
      {rows.map(({ home, decision }) => (
        <li key={home.id}>
          {decision === null ? (
            <HomeCard home={home} onDecided={handleDecided} />
          ) : (
            <DecisionMessage
              home={home}
              decision={decision}
              onChangeDecision={handleDecided}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

function PendingHomesContent(): ReactNode {
  const { data: homes, isPending, isError, refetch } = usePendingHomes();

  if (isPending) {
    return (
      <p className="sr-only" role="status">
        Loading homes…
      </p>
    );
  }

  if (isError) {
    return (
      <div>
        <p className="mb-4 text-muted">We couldn&apos;t load the list.</p>
        <Button onClick={() => void refetch()}>Try again</Button>
      </div>
    );
  }

  if (homes.length === 0) {
    return <p className="text-muted">No homes are waiting.</p>;
  }

  return <PendingHomesList homes={homes} />;
}

export function PendingHomesPage() {
  return (
    <RequireAdmin>
      <title>Homes to approve | Compare Cares</title>
      <SiteHeader currentPath="/admin/homes" />
      <main id="main" className="mx-auto max-w-[800px] px-4 py-16 lg:px-6">
        <h1 className="mb-8 font-display text-2xl font-bold text-ink">
          Homes to approve
        </h1>
        <PendingHomesContent />
      </main>
      <SiteFooter />
    </RequireAdmin>
  );
}
