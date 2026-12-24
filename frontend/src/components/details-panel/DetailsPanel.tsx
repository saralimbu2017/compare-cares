import { useEffect, useInsertionEffect, useRef } from "react";
import { Dialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import type { Facility } from "../../api/client";
import { formatMoney } from "../../lib/formatMoney";
import { CompareToggle } from "../button/CompareToggle";
import { IconButton } from "../button/IconButton";
import { FacilityAddress } from "../facility-card/FacilityAddress";
import { FacilityPhoto } from "../facility-card/FacilityPhoto";
import { CloseIcon } from "../icons";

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
}

function costComparison(costCents: number, averageCents: number): string {
  if (costCents > averageCents) return "above the area average";
  if (costCents < averageCents) return "below the area average";
  return "same as the area average";
}

export function DetailsPanel({
  facility,
  areaAverage,
  isSelected,
  isCompareFull,
  onToggleCompare,
  onClose,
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
      className="react-aria-ModalOverlay fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
    >
      <Modal className="w-full max-w-lg overflow-hidden rounded-t-2xl bg-white sm:rounded-2xl">
        <Dialog className="flex max-h-[90dvh] flex-col outline-none">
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
                <IconButton label="Close" onClick={onClose} variant="text">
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
                <div className="mt-4 grid grid-cols-2 gap-3">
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
                    <p className="text-xs text-muted">
                      {costComparison(
                        facility.cost_cents,
                        areaAverage.costCents,
                      )}
                    </p>
                  </div>
                </div>
                {facility.services.length > 0 && (
                  <div className="mt-4">
                    <h3 className="mb-2 font-semibold text-ink">Services</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {facility.services.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-sage px-2.5 py-0.5 text-sm font-medium text-forest"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="shrink-0 border-t border-line p-4">
                <CompareToggle
                  facilityName={facility.name}
                  isSelected={isSelected}
                  isFull={isCompareFull}
                  onToggle={onToggleCompare}
                  width="full"
                />
              </div>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
