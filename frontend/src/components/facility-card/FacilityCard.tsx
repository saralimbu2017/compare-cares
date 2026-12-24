import type { Facility } from "../../api/client";
import { Button } from "../button/Button";
import { CompareToggle } from "../button/CompareToggle";
import { HouseIcon, StarIcon } from "../icons";
import { formatMoney } from "../../lib/formatMoney";

interface FacilityCardProps {
  facility: Facility;
  isSelected: boolean;
  isCompareFull: boolean;
  onToggleCompare: () => void;
  onViewDetails: () => void;
}

function FacilityPhoto({
  imageUrl,
  name,
  className,
}: {
  imageUrl: string | null;
  name: string;
  className?: string;
}) {
  if (imageUrl === null) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1 bg-mint-strong ${className ?? ""}`}
      >
        <HouseIcon aria-hidden="true" className="size-6 text-forest" />
        <span className="text-xs text-forest">No photo yet</span>
      </div>
    );
  }
  return (
    <img
      src={imageUrl}
      alt={name}
      className={`object-cover ${className ?? ""}`}
    />
  );
}

function FacilityAddress({ facility }: { facility: Facility }) {
  const text =
    facility.street_address !== null
      ? `${facility.street_address}, ${facility.suburb}`
      : facility.suburb;
  return <p className="text-sm text-muted">{text}</p>;
}

export function FacilityCard({
  facility,
  isSelected,
  isCompareFull,
  onToggleCompare,
  onViewDetails,
}: FacilityCardProps) {
  const { name, image_url, rating, cost_cents, services } = facility;
  const extraServices = services.length > 3 ? services.length - 3 : 0;
  const serviceWord = services.length === 1 ? "service" : "services";
  const borderClass = isSelected ? "border-navy" : "border-line";

  return (
    <article
      aria-label={name}
      className={`overflow-hidden rounded-xl border-2 bg-white ${borderClass}`}
    >
      {/* ── Phone layout: photo left, metadata right ── */}
      <div className="flex gap-3 p-3 md:hidden">
        <div className="size-22 shrink-0 overflow-hidden rounded-lg">
          <FacilityPhoto
            imageUrl={image_url}
            name={name}
            className="h-full w-full"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display font-semibold text-ink">{name}</h3>
          <FacilityAddress facility={facility} />
          <p className="mt-1 flex items-center gap-1 text-sm">
            <StarIcon aria-hidden="true" className="shrink-0 text-star" />
            <span className="tabular-nums">{rating}/10</span>
            <span aria-hidden="true" className="text-muted">
              ·
            </span>
            <span>Cost: {formatMoney(cost_cents)}</span>
          </p>
          <p className="text-sm text-muted">
            {services.length} {serviceWord}
          </p>
        </div>
      </div>

      {/* ── Desktop layout (md+): photo top, then content ── */}
      <div className="hidden md:block">
        <div className="aspect-[16/10] overflow-hidden">
          <FacilityPhoto
            imageUrl={image_url}
            name={name}
            className="h-full w-full"
          />
        </div>
        <div className="p-4">
          <h3 className="font-display text-lg font-semibold text-ink">
            {name}
          </h3>
          <FacilityAddress facility={facility} />
          <div className="mt-3 flex gap-2">
            <div className="flex-1 rounded-lg bg-cloud p-2">
              <p className="text-xs text-muted">Rating</p>
              <p className="flex items-center gap-1 font-semibold tabular-nums">
                <StarIcon aria-hidden="true" className="shrink-0 text-star" />
                {rating}/10
              </p>
            </div>
            <div className="flex-1 rounded-lg bg-cloud p-2">
              <p className="text-xs text-muted">Cost</p>
              <p className="font-semibold tabular-nums">
                {formatMoney(cost_cents)}
              </p>
            </div>
          </div>
          {services.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {services.slice(0, 3).map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-sage px-2.5 py-0.5 text-xs font-medium text-forest"
                >
                  {s}
                </span>
              ))}
              {extraServices > 0 && (
                <span className="text-xs text-muted">
                  +{extraServices} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Shared buttons (phone: below content, desktop: below divider) ── */}
      <div className="flex flex-col gap-2 border-t border-line p-3">
        <CompareToggle
          facilityName={name}
          isSelected={isSelected}
          isFull={isCompareFull}
          onToggle={onToggleCompare}
          width="full"
        />
        <Button variant="text" width="full" onClick={onViewDetails}>
          View details →
        </Button>
      </div>
    </article>
  );
}
