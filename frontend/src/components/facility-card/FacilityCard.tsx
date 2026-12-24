import type { Facility } from "../../api/client";

interface FacilityCardProps {
  facility: Facility;
  isSelected: boolean;
  isCompareFull: boolean;
  onToggleCompare: () => void;
  onViewDetails: () => void;
}

export function FacilityCard(_props: FacilityCardProps) {
  return null;
}
