import type { Facility } from "../../api/client";

export interface AreaAverage {
  rating: number;
  costCents: number;
}

export function areaAverage(facilities: Facility[]): AreaAverage {
  if (facilities.length === 0) return { rating: 0, costCents: 0 };

  const n = facilities.length;
  const sumRating = facilities.reduce((sum, f) => sum + f.rating, 0);
  const sumCost = facilities.reduce((sum, f) => sum + f.cost_cents, 0);

  return {
    rating: Math.round((sumRating / n) * 10) / 10,
    costCents: Math.round(sumCost / n),
  };
}
