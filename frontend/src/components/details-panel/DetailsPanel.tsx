import type { Facility } from "../../api/client";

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

export function DetailsPanel(_props: DetailsPanelProps) {
  return null;
}
