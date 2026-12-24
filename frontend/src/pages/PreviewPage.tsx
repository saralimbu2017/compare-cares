import { useState } from "react";
import {
  Button,
  CompareToggle,
  IconButton,
  LinkButton,
} from "../components/button";
import { CompareBars } from "../components/compare-bars";
import { CompareSummary } from "../components/compare-summary";
import { DetailsPanel } from "../components/details-panel";
import { FacilityCard } from "../components/facility-card";
import { ResultsTabs } from "../components/results-tabs";
import { SiteHeader } from "../components/site-header";
import { SuburbCombobox } from "../components/suburb-combobox";
import type { Facility } from "../api/client";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-navy">{title}</h2>
      {children}
    </section>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

const previewFacility: Facility = {
  id: 1,
  name: "Lotus Retirement Home",
  suburb: "North Melbourne",
  street_address: "14 Elm Street",
  image_url: null,
  rating: 9,
  cost_cents: 48_450_000,
  currency: "AUD",
  services: [
    "Physio Therapy",
    "Food",
    "Gym",
    "Movie Theatre",
    "Swimming Pool",
    "Outings",
    "Library",
  ],
};

const previewAreaAverage = { rating: 7, costCents: 50_000_000 };

function DetailsPanelPreview() {
  const [facility, setFacility] = useState<Facility | null>(null);
  return (
    <Section title="DetailsPanel">
      <Row>
        <Button onClick={() => setFacility(previewFacility)}>
          Open panel (cost below avg)
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            setFacility({ ...previewFacility, cost_cents: 50_000_000 })
          }
        >
          Open panel (cost same as avg)
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            setFacility({ ...previewFacility, cost_cents: 65_000_000 })
          }
        >
          Open panel (cost above avg)
        </Button>
        <Button
          variant="text"
          onClick={() =>
            setFacility({
              ...previewFacility,
              rating: 9,
              cost_cents: 65_000_000,
            })
          }
        >
          Open panel (both above avg)
        </Button>
      </Row>
      <DetailsPanel
        facility={facility}
        areaAverage={previewAreaAverage}
        isSelected={false}
        isCompareFull={false}
        onToggleCompare={() => console.log("toggle compare")}
        onClose={() => setFacility(null)}
      />
    </Section>
  );
}

export function PreviewPage() {
  return (
    <>
      <SiteHeader currentPath="/preview" />
      <main id="main" className="mx-auto max-w-3xl space-y-10 p-8">
        <h1 className="font-display text-2xl font-bold text-navy">
          Component Preview
        </h1>

        <Section title="Button — variants">
          <Row>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <span className="rounded-md bg-navy p-2">
              <Button variant="inverse">Inverse</Button>
            </span>
            <Button variant="text">Text</Button>
          </Row>
        </Section>

        <Section title="Button — disabled">
          <Row>
            <Button variant="primary" disabled>
              Primary
            </Button>
            <Button variant="secondary" disabled>
              Secondary
            </Button>
            <Button variant="outline" disabled>
              Outline
            </Button>
            <Button variant="text" disabled>
              Text
            </Button>
          </Row>
        </Section>

        <Section title="Button — sizes">
          <Row>
            <Button size="md">Medium (44 px)</Button>
            <Button size="lg">Large (48 px)</Button>
            <Button size="xl">XL (52 px)</Button>
          </Row>
        </Section>

        <Section title="Button — widths">
          <div className="space-y-2">
            <Button width="full">Full width</Button>
            <Button width="full-on-mobile">Full on mobile, auto on md+</Button>
          </div>
        </Section>

        <Section title="LinkButton">
          <Row>
            <LinkButton to="/preview">Route link (to=)</LinkButton>
            <LinkButton href="/about" variant="secondary">
              External link (href=)
            </LinkButton>
            <LinkButton href="/login" variant="outline">
              Outline
            </LinkButton>
          </Row>
        </Section>

        <Section title="SuburbCombobox — empty">
          <div className="max-w-sm">
            <SuburbCombobox onSelect={(s) => console.log("selected:", s)} />
          </div>
        </Section>

        <Section title="SuburbCombobox — with defaultValue">
          <div className="max-w-sm">
            <SuburbCombobox
              defaultValue="Carlton"
              onSelect={(s) => console.log("selected:", s)}
            />
          </div>
        </Section>

        <Section title="SuburbCombobox — with errorMessage">
          <div className="max-w-sm">
            <SuburbCombobox
              errorMessage="Please select a suburb from the list."
              onSelect={(s) => console.log("selected:", s)}
            />
          </div>
        </Section>

        <Section title="CompareToggle">
          <Row>
            <CompareToggle
              facilityName="Lotus Retirement Home"
              isSelected={false}
              isFull={false}
              onToggle={() => console.log("toggle")}
            />
            <CompareToggle
              facilityName="Roses Resthome"
              isSelected={true}
              isFull={false}
              onToggle={() => console.log("toggle")}
            />
            <CompareToggle
              facilityName="Sunrise Lodge"
              isSelected={false}
              isFull={true}
              onToggle={() => console.log("toggle")}
            />
            <CompareToggle
              facilityName="Lotus Retirement Home"
              isSelected={true}
              isFull={true}
              onToggle={() => console.log("toggle")}
            />
          </Row>
        </Section>

        <Section title="FacilityCard — normal (phone + desktop)">
          <div className="max-w-sm">
            <FacilityCard
              facility={previewFacility}
              isSelected={false}
              isCompareFull={false}
              onToggleCompare={() => console.log("toggle")}
              onViewDetails={() => console.log("view details")}
            />
          </div>
        </Section>

        <Section title="FacilityCard — selected">
          <div className="max-w-sm">
            <FacilityCard
              facility={previewFacility}
              isSelected={true}
              isCompareFull={false}
              onToggleCompare={() => console.log("toggle")}
              onViewDetails={() => console.log("view details")}
            />
          </div>
        </Section>

        <Section title="FacilityCard — compare full (not selected)">
          <div className="max-w-sm">
            <FacilityCard
              facility={previewFacility}
              isSelected={false}
              isCompareFull={true}
              onToggleCompare={() => console.log("toggle")}
              onViewDetails={() => console.log("view details")}
            />
          </div>
        </Section>

        <Section title="FacilityCard — no photo">
          <div className="max-w-sm">
            <FacilityCard
              facility={{ ...previewFacility, image_url: null }}
              isSelected={false}
              isCompareFull={false}
              onToggleCompare={() => console.log("toggle")}
              onViewDetails={() => console.log("view details")}
            />
          </div>
        </Section>

        <Section title="FacilityCard — no address">
          <div className="max-w-sm">
            <FacilityCard
              facility={{ ...previewFacility, street_address: null }}
              isSelected={false}
              isCompareFull={false}
              onToggleCompare={() => console.log("toggle")}
              onViewDetails={() => console.log("view details")}
            />
          </div>
        </Section>

        <Section title="FacilityCard — 3 services (no '+N more')">
          <div className="max-w-sm">
            <FacilityCard
              facility={{
                ...previewFacility,
                services: ["Food", "Gym", "Library"],
              }}
              isSelected={false}
              isCompareFull={false}
              onToggleCompare={() => console.log("toggle")}
              onViewDetails={() => console.log("view details")}
            />
          </div>
        </Section>

        <Section title="FacilityCard — no services">
          <div className="max-w-sm">
            <FacilityCard
              facility={{ ...previewFacility, services: [] }}
              isSelected={false}
              isCompareFull={false}
              onToggleCompare={() => console.log("toggle")}
              onViewDetails={() => console.log("view details")}
            />
          </div>
        </Section>

        <Section title="FacilityCard — very long name">
          <div className="max-w-sm">
            <FacilityCard
              facility={{
                ...previewFacility,
                name: "The Grandview Luxury Aged Care and Retirement Residence of North Melbourne",
              }}
              isSelected={false}
              isCompareFull={false}
              onToggleCompare={() => console.log("toggle")}
              onViewDetails={() => console.log("view details")}
            />
          </div>
        </Section>

        <Section title="CompareBars — 2 homes">
          <div className="max-w-sm">
            <CompareBars
              title="Rating"
              scaleLabel="Scale 0–10"
              max={10}
              items={[
                {
                  id: 1,
                  name: "Lotus Retirement Home",
                  value: 9,
                  label: "9/10",
                },
                { id: 2, name: "Roses Resthome", value: 6, label: "6/10" },
              ]}
            />
          </div>
        </Section>

        <Section title="CompareBars — 3 homes, cost">
          <div className="max-w-sm">
            <CompareBars
              title="Cost"
              scaleLabel="Scale $0–$600,000"
              max={60_000_000}
              items={[
                {
                  id: 1,
                  name: "Lotus Retirement Home",
                  value: 48_450_000,
                  label: "$484,500",
                },
                {
                  id: 2,
                  name: "Roses Resthome",
                  value: 55_000_000,
                  label: "$550,000",
                },
                { id: 3, name: "Sunrise Lodge", value: 0, label: "$0" },
              ]}
            />
          </div>
        </Section>

        <Section title="CompareSummary — 0 homes">
          <CompareSummary facilities={[]} />
        </Section>

        <Section title="CompareSummary — 1 home">
          <CompareSummary facilities={[previewFacility]} />
        </Section>

        <Section title="CompareSummary — 2 homes">
          <CompareSummary
            facilities={[
              previewFacility,
              {
                id: 2,
                name: "Roses Resthome",
                suburb: "North Melbourne",
                street_address: "5 Rose Lane",
                image_url: null,
                rating: 6,
                cost_cents: 55_000_000,
                currency: "AUD",
                services: ["Food", "Gym"],
              },
            ]}
          />
        </Section>

        <Section title="CompareSummary — 3 homes (with a tie)">
          <CompareSummary
            facilities={[
              previewFacility,
              {
                id: 2,
                name: "Roses Resthome",
                suburb: "North Melbourne",
                street_address: "5 Rose Lane",
                image_url: null,
                rating: 9,
                cost_cents: 55_000_000,
                currency: "AUD",
                services: ["Food", "Gym"],
              },
              {
                id: 3,
                name: "Sunrise Lodge",
                suburb: "North Melbourne",
                street_address: null,
                image_url: null,
                rating: 7,
                cost_cents: 48_450_000,
                currency: "AUD",
                services: ["Food"],
              },
            ]}
          />
        </Section>

        <Section title="ResultsTabs — 0 in compare">
          <ResultsTabs
            facilityCount={12}
            compareCount={0}
            selectedTab="facilities"
            onTabChange={(t) => console.log("tab:", t)}
            facilitiesPanel={
              <p className="p-4 text-sm text-muted">
                Facilities list goes here
              </p>
            }
            comparePanel={
              <p className="p-4 text-sm text-muted">Compare panel goes here</p>
            }
          />
        </Section>

        <Section title="ResultsTabs — 2 in compare, on facilities tab">
          <ResultsTabs
            facilityCount={12}
            compareCount={2}
            selectedTab="facilities"
            onTabChange={(t) => console.log("tab:", t)}
            facilitiesPanel={
              <p className="p-4 text-sm text-muted">
                Facilities list goes here
              </p>
            }
            comparePanel={
              <p className="p-4 text-sm text-muted">Compare panel goes here</p>
            }
          />
        </Section>

        <Section title="ResultsTabs — 3 in compare, on compare tab">
          <ResultsTabs
            facilityCount={12}
            compareCount={3}
            selectedTab="compare"
            onTabChange={(t) => console.log("tab:", t)}
            facilitiesPanel={
              <p className="p-4 text-sm text-muted">
                Facilities list goes here
              </p>
            }
            comparePanel={
              <p className="p-4 text-sm text-muted">Compare panel goes here</p>
            }
          />
        </Section>

        <DetailsPanelPreview />

        <Section title="IconButton">
          <Row>
            <IconButton label="Close" variant="outline">
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="4" y1="4" x2="16" y2="16" />
                <line x1="16" y1="4" x2="4" y2="16" />
              </svg>
            </IconButton>
            <IconButton label="Search" variant="primary">
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="8.5" cy="8.5" r="5.5" />
                <line x1="13" y1="13" x2="18" y2="18" />
              </svg>
            </IconButton>
            <IconButton label="Menu" disabled>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="3" y1="6" x2="17" y2="6" />
                <line x1="3" y1="10" x2="17" y2="10" />
                <line x1="3" y1="14" x2="17" y2="14" />
              </svg>
            </IconButton>
          </Row>
        </Section>
      </main>
    </>
  );
}
