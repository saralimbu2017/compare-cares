import type { Facility } from "../../api/client";
import { CompareBars } from "../compare-bars";
import { formatMoney } from "../../lib/formatMoney";
import {
  costScaleCents,
  highestRated,
  lowestCost,
  mostServices,
} from "./compareStats";

interface CompareSummaryProps {
  facilities: Facility[];
}

interface WinnerRowProps {
  label: string;
  names: string[];
  value: string;
}

function joinNames(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0] ?? ""} and ${names[1] ?? ""}`;
  const last = names[names.length - 1] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${last}`;
}

function WinnerRow({ label, names, value }: WinnerRowProps) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-forest">
        {label}
      </p>
      <p className="text-sm text-forest">
        {joinNames(names)} ({value})
      </p>
    </div>
  );
}

export function CompareSummary({ facilities }: CompareSummaryProps) {
  if (facilities.length < 2) {
    return (
      <div className="rounded-xl border-2 border-dashed border-line p-6 text-center">
        <p className="text-muted">
          Choose &ldquo;+ Compare&rdquo; on at least 2 homes to see them side by
          side.
        </p>
      </div>
    );
  }

  const rated = highestRated(facilities);
  const cost = lowestCost(facilities);
  const services = mostServices(facilities);
  const maxCostScale = costScaleCents(facilities);
  const serviceWord = services.value === 1 ? "service" : "services";

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-mint p-4">
        <div className="space-y-3">
          <WinnerRow
            label="Highest rated"
            names={rated.names}
            value={`${rated.value}/10`}
          />
          <WinnerRow
            label="Lowest cost"
            names={cost.names}
            value={formatMoney(cost.value)}
          />
          <WinnerRow
            label="Most services"
            names={services.names}
            value={`${services.value} ${serviceWord}`}
          />
        </div>
      </div>

      <div className="space-y-5">
        <CompareBars
          title="Rating"
          scaleLabel="Scale 0–10"
          max={10}
          items={facilities.map((f) => ({
            id: f.id,
            name: f.name,
            value: f.rating,
            label: `${f.rating}/10`,
          }))}
        />
        <CompareBars
          title="Cost"
          scaleLabel={`Scale $0–${formatMoney(maxCostScale)}`}
          max={maxCostScale}
          items={facilities.map((f) => ({
            id: f.id,
            name: f.name,
            value: f.cost_cents,
            label: formatMoney(f.cost_cents),
          }))}
        />
        <CompareBars
          title="Services offered"
          scaleLabel="Scale 0–10"
          max={10}
          items={facilities.map((f) => ({
            id: f.id,
            name: f.name,
            value: f.services.length,
            label: `${f.services.length} ${f.services.length === 1 ? "service" : "services"}`,
          }))}
        />
      </div>
    </div>
  );
}
