import type { Facility } from "../../api/client";

export function highestRated(
  _facilities: Facility[],
): { names: string[]; value: number } {
  return { names: [], value: 0 };
}

export function lowestCost(
  _facilities: Facility[],
): { names: string[]; value: number } {
  return { names: [], value: 0 };
}

export function mostServices(
  _facilities: Facility[],
): { names: string[]; value: number } {
  return { names: [], value: 0 };
}

export function costScaleCents(_facilities: Facility[]): number {
  return 0;
}
