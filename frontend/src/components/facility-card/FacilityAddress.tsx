import type { Facility } from "../../api/client";

interface FacilityAddressProps {
  facility: Pick<Facility, "street_address" | "suburb">;
}

export function FacilityAddress({ facility }: FacilityAddressProps) {
  const text =
    facility.street_address !== null
      ? `${facility.street_address}, ${facility.suburb}`
      : facility.suburb;
  return <p className="text-sm text-muted">{text}</p>;
}
