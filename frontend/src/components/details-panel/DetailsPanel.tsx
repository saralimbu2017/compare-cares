import { type ReactNode, useEffect, useInsertionEffect, useRef } from "react";
import { Dialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import type { Facility } from "../../api/client";
import { formatMoney } from "../../lib/formatMoney";
import { Button, CompareToggle, IconButton } from "../button";
import { FacilityAddress } from "../facility-card/FacilityAddress";
import { FacilityPhoto } from "../facility-card/FacilityPhoto";
import { CloseIcon } from "../icons";
import { CompareBars } from "../compare-bars";
import { groupServices } from "./serviceGroups";

interface AreaAverage {
  rating: number;
  costCents: number;
}

interface DetailsPanelProps {
  facility: Facility | null;
  areaAverage: AreaAverage;
  isSelected: boolean;
  isCompareFull: boolean;
  onToggleCompare: () => void;
  onClose: () => void;
  children?: ReactNode;
}

function comparison(value: number, average: number, suburb: string): string {
  if (value > average) return `Above the ${suburb} average`;
  if (value < average) return `Below the ${suburb} average`;
  return `Same as the ${suburb} average`;
}

export function DetailsPanel({
  facility,
  areaAverage,
  isSelected,
  isCompareFull,
  onToggleCompare,
  onClose,
  children,
}: DetailsPanelProps) {
  const restoreTargetRef = useRef<HTMLElement | null>(null);

  // useInsertionEffect fires before any DOM mutations, capturing the trigger
  // button before React Aria applies aria-hidden (which would move focus to
  // <body> and cause FocusScope to record the wrong restore target).
  useInsertionEffect(() => {
    if (facility !== null && restoreTargetRef.current === null) {
      const el = document.activeElement;
      restoreTargetRef.current = el instanceof HTMLElement ? el : null;
    }
  }, [facility]);

  // Restore focus after FocusScope's own (incorrect) cleanup has run.
  useEffect(() => {
    if (facility !== null) return;
    restoreTargetRef.current?.focus();
    restoreTargetRef.current = null;
  }, [facility]);

  return (
    <ModalOverlay
      isOpen={facility !== null}
      isDismissable
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      className="react-aria-ModalOverlay fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-stretch md:justify-end"
    >
      <Modal className="w-full overflow-hidden rounded-t-2xl bg-white md:h-full md:max-h-none md:w-[480px] md:rounded-l-2xl md:rounded-r-none">
        <Dialog className="flex max-h-[88dvh] flex-col outline-none md:max-h-full md:h-full">
          {facility !== null && (
            <>
              <div className="flex shrink-0 items-start justify-between gap-2 border-b border-line p-4">
                <Heading
                  slot="title"
                  level={2}
                  className="font-display text-lg font-semibold text-ink"
                >
                  {facility.name}
                </Heading>
                <IconButton
                  label="Close details"
                  onClick={onClose}
                  variant="text"
                >
                  <CloseIcon aria-hidden="true" />
                </IconButton>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <div className="aspect-[16/10] overflow-hidden rounded-xl">
                  <FacilityPhoto
                    imageUrl={facility.image_url}
                    name={facility.name}
                    className="h-full w-full"
                  />
                </div>
                <div className="mt-2">
                  <FacilityAddress facility={facility} />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-lg bg-cloud p-3">
                    <p className="text-xs text-muted">Rating</p>
                    <p className="font-semibold tabular-nums">
                      {facility.rating}/10
                    </p>
                  </div>
                  <div className="rounded-lg bg-cloud p-3">
                    <p className="text-xs text-muted">Cost</p>
                    <p className="font-semibold tabular-nums">
                      {formatMoney(facility.cost_cents)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-cloud p-3">
                    <p className="text-xs text-muted">Services</p>
                    <p className="font-semibold tabular-nums">
                      {facility.services.length}
                    </p>
                  </div>
                </div>
                {facility.services.length > 0 && (
                  <div className="mt-4">
                    <h3 className="mb-3 font-semibold text-ink">Services</h3>
                    {Array.from(groupServices(facility.services)).map(
                      ([group, services]) => (
                        <div key={group} className="mb-3">
                          <p className="mb-1.5 text-xs font-semibold text-muted">
                            {group}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {services.map((s) => (
                              <span
                                key={s}
                                className="rounded-full bg-sage px-2.5 py-0.5 text-sm font-medium text-forest"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                )}
                <div className="mt-6">
                  <h3 className="mb-3 font-semibold text-ink">
                    How it compares in {facility.suburb}
                  </h3>
                  <div className="space-y-5">
                    <div>
                      <CompareBars
                        title="Rating"
                        scaleLabel="Scale 0–10"
                        max={10}
                        items={[
                          {
                            id: facility.id,
                            name: facility.name,
                            value: facility.rating,
                            label: `${facility.rating}/10`,
                          },
                          {
                            id: 0,
                            name: `${facility.suburb} average`,
                            value: areaAverage.rating,
                            label: `${areaAverage.rating}/10`,
                          },
                        ]}
                      />
                      <p className="mt-1 text-sm text-muted">
                        {comparison(
                          facility.rating,
                          areaAverage.rating,
                          facility.suburb,
                        )}
                      </p>
                    </div>
                    <div>
                      <CompareBars
                        title="Cost"
                        scaleLabel={`Scale $0–${formatMoney(Math.max(facility.cost_cents, areaAverage.costCents))}`}
                        max={Math.max(
                          facility.cost_cents,
                          areaAverage.costCents,
                        )}
                        items={[
                          {
                            id: facility.id,
                            name: facility.name,
                            value: facility.cost_cents,
                            label: formatMoney(facility.cost_cents),
                          },
                          {
                            id: 0,
                            name: `${facility.suburb} average`,
                            value: areaAverage.costCents,
                            label: formatMoney(areaAverage.costCents),
                          },
                        ]}
                      />
                      <p className="mt-1 text-sm text-muted">
                        {comparison(
                          facility.cost_cents,
                          areaAverage.costCents,
                          facility.suburb,
                        )}
                      </p>
                    </div>
                  </div>
                </div>
                {children && <div className="mt-6">{children}</div>}
              </div>
              <div className="shrink-0 border-t border-line p-4">
                <div className="flex items-center gap-3">
                  <CompareToggle
                    facilityName={facility.name}
                    isSelected={isSelected}
                    isFull={isCompareFull}
                    onToggle={onToggleCompare}
                    width="full"
                  />
                  <Button variant="outline" onClick={onClose}>
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
