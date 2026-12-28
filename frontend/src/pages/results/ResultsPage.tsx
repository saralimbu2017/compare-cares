import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import type { Facility } from "../../api/client";
import { ApiError, getFacility } from "../../api/client";
import { areaAverage } from "../../features/results/areaAverage";
import { useFacilities } from "../../features/results/useFacilities";
import {
  parseSortKey,
  sortFacilities,
} from "../../features/results/sortFacilities";
import { MAX_COMPARE } from "../../features/compare/constants";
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
import { ReviewSection } from "../../features/reviews/ReviewSection";
import { ErrorShell } from "./ErrorShell";
import { PhoneResultsHeader } from "./PhoneResultsHeader";
import { NotFoundPage } from "../not-found/NotFoundPage";

const ChevronDown = () => (
  <svg
    aria-hidden="true"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
  >
    <path d="M4 6l4 4 4-4" />
  </svg>
);

export function ResultsPage() {
  const [params, setParams] = useSearchParams();
  const suburb = params.get("suburb") || null;
  const rawFacilityId = Number(params.get("facility")) || null;
  const sortKey = parseSortKey(params.get("sort"));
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

  function handleSortChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const val = e.target.value;
    setParams(
      (p) => {
        if (val === "rating") p.delete("sort");
        else p.set("sort", val);
        return p;
      },
      { replace: true },
    );
  }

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

  const count = facilities.length;
  const facilityLabel = count === 1 ? "facility" : "facilities";
  const homeLabel = count === 1 ? "home" : "homes";
  const avg = areaAverage(facilities);
  const openFacility = facilities.find((f) => f.id === facilityId) ?? null;
  const compareFacilities = compareIds
    .map((id) => facilities.find((f) => f.id === id))
    .filter((f): f is Facility => f !== undefined);
  const sortedFacilities = sortFacilities(facilities, sortKey);
  const compareHint =
    compareIds.length >= MAX_COMPARE
      ? `Limit reached: compare up to ${MAX_COMPARE} homes at a time.`
      : `Add up to ${MAX_COMPARE} homes to compare.`;

  const panel = (
    <DetailsPanel
      facility={openFacility}
      areaAverage={avg}
      onClose={closePanel}
    >
      {facilityId !== null && (
        <ReviewSection key={facilityId} facilityId={facilityId} />
      )}
    </DetailsPanel>
  );

  if (isDesktop) {
    return (
      <>
        <title>{`Aged care homes in ${displaySuburb} | Compare Cares`}</title>
        <SiteHeader currentPath="/results" />
        <main id="main" className="mx-auto max-w-[1200px] px-4 py-6 lg:px-6">
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex items-center gap-2 text-sm text-muted">
              <li>
                <Link to="/" className="underline hover:text-ink">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <span aria-current="page" className="text-ink">
                  Search results
                </span>
              </li>
            </ol>
          </nav>
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-ink">
                Aged care homes in {displaySuburb}
              </h1>
              <p className="mt-1 text-sm text-muted">
                {count} {facilityLabel} found ·{" "}
                <Link to="/" className="underline hover:text-ink">
                  Change suburb
                </Link>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <label
                htmlFor="sort-by"
                className="text-sm font-semibold text-ink"
              >
                Sort by
              </label>
              <div className="relative">
                <select
                  id="sort-by"
                  value={sortKey}
                  onChange={handleSortChange}
                  className="h-13 cursor-pointer appearance-none rounded-lg border border-field bg-white px-3 pr-10 text-base text-ink"
                >
                  <option value="rating">Highest rated</option>
                  <option value="cost">Lowest cost</option>
                  <option value="services">Most services</option>
                </select>
                <ChevronDown />
              </div>
            </div>
          </div>
          <div className="flex gap-8">
            <div className="min-w-0 flex-1">
              <h2 className="sr-only">Facilities</h2>
              <ul
                className="grid grid-cols-1 gap-4 lg:grid-cols-2"
                aria-label="Facilities"
              >
                {sortedFacilities.map((f) => (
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
            </div>
            <aside className="w-80 shrink-0">
              <div className="sticky top-4 rounded-xl border border-line bg-white p-4">
                <h2 className="mb-1 font-display text-base font-bold text-ink">
                  Compare facilities ({compareIds.length}/{MAX_COMPARE})
                </h2>
                <p role="status" className="mb-3 text-sm text-muted">
                  {compareHint}
                </p>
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
          header={<PhoneResultsHeader suburb={displaySuburb} />}
          facilitiesPanel={
            <>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-muted">
                  {count} {homeLabel} found
                </span>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="sort-by"
                    className="text-sm font-semibold text-ink"
                  >
                    Sort by
                  </label>
                  <div className="relative">
                    <select
                      id="sort-by"
                      value={sortKey}
                      onChange={handleSortChange}
                      className="h-13 cursor-pointer appearance-none rounded-lg border border-field bg-white px-3 pr-10 text-base text-ink"
                    >
                      <option value="rating">Highest rated</option>
                      <option value="cost">Lowest cost</option>
                      <option value="services">Most services</option>
                    </select>
                    <ChevronDown />
                  </div>
                </div>
              </div>
              <h2 className="sr-only">Facilities</h2>
              <ul
                className="[&_button]:scroll-mt-48 space-y-3 px-4"
                aria-label="Facilities"
              >
                {sortedFacilities.map((f) => (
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
            </>
          }
          comparePanel={
            <div className="mx-4 rounded-xl border border-line bg-white p-4">
              <h2 className="sr-only">Compare facilities</h2>
              <ComparePanel
                facilities={compareFacilities}
                onRemove={(id) => toggleCompare(id)}
              />
              <Button
                variant="secondary"
                width="full"
                className="mt-4"
                onClick={() => setTab("facilities")}
              >
                + Add or change homes
              </Button>
            </div>
          }
        />
        {panel}
      </main>
    </>
  );
}
