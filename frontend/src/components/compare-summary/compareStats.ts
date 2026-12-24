import type { Facility } from "../../api/client";

export function highestRated(facilities: Facility[]): {
  names: string[];
  value: number;
} {
  const max = Math.max(...facilities.map((f) => f.rating));
  return {
    names: facilities.filter((f) => f.rating === max).map((f) => f.name),
    value: max,
  };
}

export function lowestCost(facilities: Facility[]): {
  names: string[];
  value: number;
} {
  const min = Math.min(...facilities.map((f) => f.cost_cents));
  return {
    names: facilities.filter((f) => f.cost_cents === min).map((f) => f.name),
    value: min,
  };
}

export function mostServices(facilities: Facility[]): {
  names: string[];
  value: number;
} {
  const max = Math.max(...facilities.map((f) => f.services.length));
  return {
    names: facilities
      .filter((f) => f.services.length === max)
      .map((f) => f.name),
    value: max,
  };
}

export function costScaleCents(facilities: Facility[]): number {
  const maxCents = Math.max(...facilities.map((f) => f.cost_cents));
  const dollars = maxCents / 100;
  return Math.ceil(dollars / 100_000) * 100_000 * 100;
}
