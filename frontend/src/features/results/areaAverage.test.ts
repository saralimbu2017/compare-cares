import { describe, expect, it } from "vitest";
import type { Facility } from "../../api/client";
import { areaAverage } from "./areaAverage";

function makeHome(rating: number, cost_cents: number): Facility {
  return {
    id: 1,
    name: "Test Home",
    suburb: "North Melbourne",
    street_address: null,
    image_url: null,
    rating,
    cost_cents,
    currency: "AUD",
    services: [],
  };
}

describe("areaAverage", () => {
  it("returns the home's own values when there is only one home", () => {
    const result = areaAverage([makeHome(7, 50_000_000)]);
    expect(result.rating).toBe(7);
    expect(result.costCents).toBe(50_000_000);
  });

  it("averages rating and cost across multiple homes", () => {
    const homes = [
      makeHome(6, 40_000_000),
      makeHome(8, 60_000_000),
      makeHome(7, 50_000_000),
    ];
    const result = areaAverage(homes);
    expect(result.rating).toBe(7);
    expect(result.costCents).toBe(50_000_000);
  });

  it("rounds rating to 1 decimal place", () => {
    // 7 + 7 + 8 = 22 / 3 = 7.333... → 7.3
    const homes = [makeHome(7, 10), makeHome(7, 10), makeHome(8, 10)];
    const result = areaAverage(homes);
    expect(result.rating).toBe(7.3);
  });
});
