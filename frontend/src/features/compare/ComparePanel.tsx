import type { Facility } from "../../api/client";
import { IconButton } from "../../components/button";
import { CompareSummary } from "../../components/compare-summary/CompareSummary";
import { CloseIcon } from "../../components/icons";

interface ComparePanelProps {
  facilities: Facility[];
  onRemove: (id: number) => void;
}

export function ComparePanel({ facilities, onRemove }: ComparePanelProps) {
  return (
    <div className="space-y-4">
      {facilities.length > 0 && (
        <ul className="space-y-2">
          {facilities.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-line p-3"
            >
              <span className="font-medium text-ink">{f.name}</span>
              <IconButton
                label={`Remove ${f.name}`}
                onClick={() => onRemove(f.id)}
                variant="text"
              >
                <CloseIcon aria-hidden="true" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
      <CompareSummary facilities={facilities} />
    </div>
  );
}
