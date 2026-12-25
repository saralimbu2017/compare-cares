import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Facility } from "../../api/client";
import { ApiError, getFacility } from "../../api/client";
import { areaAverage } from "../../features/results/areaAverage";
import { useFacilities } from "../../features/results/useFacilities";
import { useCompareSelection } from "../../features/compare/useCompareSelection";
import { useDetailsPanel } from "../../features/results/useDetailsPanel";
import { useIsDesktop } from "../../lib/useIsDesktop";
import { Button } from "../../components/button/Button";
import { LinkButton } from "../../components/button/LinkButton";
import { ComparePanel } from "../../features/compare/ComparePanel";
import { DetailsPanel } from "../../components/details-panel/DetailsPanel";
import { FacilityCard } from "../../components/facility-card/FacilityCard";
import { FacilityCardSkeleton } from "../../components/facility-card/FacilityCardSkeleton";
import { ResultsTabs } from "../../components/results-tabs/ResultsTabs";
import { SiteFooter } from "../../components/site-footer/SiteFooter";
import { SiteHeader } from "../../components/site-header/SiteHeader";
import { ErrorShell } from "./ErrorShell";
import { NotFoundPage } from "../not-found/NotFoundPage";

export function ResultsPage() {
  const [params] = useSearchParams();
  const suburb = params.get("suburb") || null;
  const rawFacilityId = Number(params.get("facility")) || null;
  const isDesktop = useIsDesktop();
  const [tab, setTab] = useState<"facilities" | "compare">("facilities");

  const singleFacilityQuery = useQuery({
    queryKey: ["facility", rawFacilityId],
    queryFn: () => getFacility(rawFacilityId!),
    enabled: suburb === null && rawFacilityId !== null,
  });

  const facilitiesQuery = useFacilities(suburb);
  const facilities = facilitiesQuery.data ?? [];
  const facilityIds = facilities.map((f) => f.id);

  const {
    ids: compareIds,
    isFull: isCompareFull,
    toggle: toggleCompare,
  } = useCompareSelection(facilityIds);
  const { facilityId, open: openPanel, close: closePanel } = useDetailsPanel();

  if (suburb === null) {
    if (rawFacilityId === null) {
      return <Navigate to="/" replace />;
    }
    if (singleFacilityQuery.isError) {
      if (
        singleFacilityQuery.error instanceof ApiError &&
        singleFacilityQuery.error.status === 404
      ) {
        return <NotFoundPage />;
      }
      return (
        <ErrorShell
          title="Something went wrong | Compare Cares"
          heading="Something went wrong"
        >
          <p className="text-muted">
            We couldn't load the page. Please try again.
          </p>
          <div className="mt-6">
            <Button onClick={() => void singleFacilityQuery.refetch()}>
              Try again
            </Button>
          </div>
        </ErrorShell>
      );
    }
    if (singleFacilityQuery.data) {
      const next = new URLSearchParams(params);
      next.set("suburb", singleFacilityQuery.data.suburb);
      return <Navigate to={`/results?${next.toString()}`} replace />;
    }
    return (
      <p className="sr-only" role="status">
        Loading…
      </p>
    );
  }

  if (facilitiesQuery.isPending) {
    return (
      <>
        <title>{`Aged care homes in ${suburb} | Compare Cares`}</title>
        <SiteHeader currentPath="/results" />
        <main id="main" className="mx-auto max-w-[1200px] px-4 py-6 lg:px-6">
          <p className="sr-only" role="status">
            Loading homes…
          </p>
          <ul
            className="grid grid-cols-1 gap-4 lg:grid-cols-2"
            aria-label="Facilities"
          >
            {Array.from({ length: 4 }, (_, i) => (
              <li key={i}>
                <FacilityCardSkeleton />
              </li>
            ))}
          </ul>
        </main>
        <SiteFooter />
      </>
    );
  }

  if (facilitiesQuery.isError) {
    return (
      <ErrorShell
        title={`Aged care homes in ${suburb} | Compare Cares`}
        heading={`Aged care homes in ${suburb}`}
      >
        <p className="text-muted">We couldn't load homes. Please try again.</p>
        <div className="mt-6">
          <Button onClick={() => void facilitiesQuery.refetch()}>
            Try again
          </Button>
        </div>
      </ErrorShell>
    );
  }

  const displaySuburb = facilities[0]?.suburb ?? suburb;

  if (facilities.length === 0) {
    return (
      <ErrorShell
        title={`Aged care homes in ${suburb} | Compare Cares`}
        heading={`Aged care homes in ${suburb}`}
      >
        <p className="text-muted">No facilities found in {suburb}.</p>
        <div className="mt-6">
          <LinkButton to="/">Search another suburb</LinkButton>
        </div>
      </ErrorShell>
    );
  }

  const avg = areaAverage(facilities);
  const openFacility = facilities.find((f) => f.id === facilityId) ?? null;
  const compareFacilities = compareIds
    .map((id) => facilities.find((f) => f.id === id))
    .filter((f): f is Facility => f !== undefined);

  const panel = (
    <DetailsPanel
      facility={openFacility}
      areaAverage={avg}
      isSelected={facilityId !== null && compareIds.includes(facilityId)}
      isCompareFull={isCompareFull}
      onToggleCompare={() => {
        if (facilityId !== null) toggleCompare(facilityId);
      }}
      onClose={closePanel}
    />
  );

  if (isDesktop) {
    return (
      <>
        <title>{`Aged care homes in ${displaySuburb} | Compare Cares`}</title>
        <SiteHeader currentPath="/results" />
        <main id="main" className="mx-auto max-w-[1200px] px-4 py-6 lg:px-6">
          <h1 className="mb-6 font-display text-2xl font-bold text-ink">
            Aged care homes in {displaySuburb}
          </h1>
          <div className="flex gap-8">
            <ul
              className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2"
              aria-label="Facilities"
            >
              {facilities.map((f) => (
                <li key={f.id}>
                  <FacilityCard
                    facility={f}
                    isSelected={compareIds.includes(f.id)}
                    isCompareFull={isCompareFull}
                    onToggleCompare={() => toggleCompare(f.id)}
                    onViewDetails={() => openPanel(f.id)}
                  />
                </li>
              ))}
            </ul>
            <aside className="w-80 shrink-0">
              <div className="sticky top-4">
                <ComparePanel
                  facilities={compareFacilities}
                  onRemove={(id) => toggleCompare(id)}
                />
              </div>
            </aside>
          </div>
        </main>
        <SiteFooter />
        {panel}
      </>
    );
  }

  return (
    <>
      <title>{`Aged care homes in ${displaySuburb} | Compare Cares`}</title>
      <main id="main">
        <ResultsTabs
          facilityCount={facilities.length}
          compareCount={compareIds.length}
          selectedTab={tab}
          onTabChange={setTab}
          header={
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <Link
                to="/"
                className="flex min-h-11 items-center text-sm font-medium text-navy"
              >
                ← Home
              </Link>
              <h1 className="font-display text-lg font-bold text-ink">
                {displaySuburb}
              </h1>
            </div>
          }
          facilitiesPanel={
            <ul className="space-y-3 px-4" aria-label="Facilities">
              {facilities.map((f) => (
                <li key={f.id}>
                  <FacilityCard
                    facility={f}
                    isSelected={compareIds.includes(f.id)}
                    isCompareFull={isCompareFull}
                    onToggleCompare={() => toggleCompare(f.id)}
                    onViewDetails={() => openPanel(f.id)}
                  />
                </li>
              ))}
            </ul>
          }
          comparePanel={
            <div className="px-4">
              <ComparePanel
                facilities={compareFacilities}
                onRemove={(id) => toggleCompare(id)}
              />
              <button
                className="mt-4 w-full rounded-lg border-2 border-dashed border-cloud py-3 text-sm font-medium text-muted hover:border-navy hover:text-navy"
                onClick={() => setTab("facilities")}
              >
                + Add or change homes
              </button>
            </div>
          }
        />
        {panel}
      </main>
    </>
  );
}
