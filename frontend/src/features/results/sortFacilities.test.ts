import { describe, expect, it } from "vitest";
import type { Facility } from "../../api/client";
import { parseSortKey, sortFacilities } from "./sortFacilities";

function makeHome(
  id: number,
  name: string,
  rating: number,
  cost_cents: number,
  services: string[] = [],
): Facility {
  return {
    id,
    name,
    suburb: "North Melbourne",
    street_address: null,
    image_url: null,
    rating,
    cost_cents,
    currency: "AUD",
    services,
  };
}

const autumn = makeHome(2, "Autumn Grove", 7, 55_000_000, [
  "Food",
  "Physio Therapy",
  "Gym",
]);
const riverside = makeHome(3, "Riverside Gardens", 8, 62_000_000, [
  "Food",
  "Housekeeping",
  "Swimming Pool",
]);
const magnolia = makeHome(4, "Magnolia Court", 6, 47_000_000, [
  "Food",
  "Gym",
  "Movie Theatre",
]);
const elms = makeHome(5, "The Elms", 9, 71_000_000, [
  "Food",
  "Gym",
  "Swimming Pool",
  "Library and Internet",
]);

const homes = [autumn, riverside, magnolia, elms];

describe("parseSortKey", () => {
  it("returns 'rating' for null", () => {
    expect(parseSortKey(null)).toBe("rating");
  });

  it("returns 'cost' for 'cost'", () => {
    expect(parseSortKey("cost")).toBe("cost");
  });

  it("returns 'services' for 'services'", () => {
    expect(parseSortKey("services")).toBe("services");
  });

  it("returns 'rating' for an unknown value", () => {
    expect(parseSortKey("unknown")).toBe("rating");
    expect(parseSortKey("NAME")).toBe("rating");
  });
});

describe("sortFacilities", () => {
  it("does not mutate the original array", () => {
    const original = [...homes];
    sortFacilities(homes, "cost");
    expect(homes).toEqual(original);
  });

  describe("rating (default)", () => {
    it("sorts by highest rating first", () => {
      const result = sortFacilities(homes, "rating");
      expect(result.map((h) => h.name)).toEqual([
        "The Elms",
        "Riverside Gardens",
        "Autumn Grove",
        "Magnolia Court",
      ]);
    });

    it("breaks rating ties by lowest cost first", () => {
      const a = makeHome(1, "Alpha", 8, 60_000_000);
      const b = makeHome(2, "Beta", 8, 50_000_000);
      const result = sortFacilities([a, b], "rating");
      expect(result[0]!.name).toBe("Beta"); // lower cost wins
    });
  });

  describe("cost", () => {
    it("sorts by lowest cost first", () => {
      const result = sortFacilities(homes, "cost");
      expect(result.map((h) => h.name)).toEqual([
        "Magnolia Court",
        "Autumn Grove",
        "Riverside Gardens",
        "The Elms",
      ]);
    });

    it("breaks cost ties by highest rating first", () => {
      const a = makeHome(1, "Alpha", 7, 50_000_000);
      const b = makeHome(2, "Beta", 9, 50_000_000);
      const result = sortFacilities([a, b], "cost");
      expect(result[0]!.name).toBe("Beta"); // higher rating wins
    });
  });

  describe("services", () => {
    it("sorts by most services first, then highest rating for ties", () => {
      const result = sortFacilities(homes, "services");
      // elms: 4 services; riverside/autumn/magnolia all have 3
      // among the 3-service group: riverside(8) > autumn(7) > magnolia(6)
      expect(result.map((h) => h.name)).toEqual([
        "The Elms",
        "Riverside Gardens",
        "Autumn Grove",
        "Magnolia Court",
      ]);
    });
  });

  describe("final tie-breakers", () => {
    it("breaks ties by name (localeCompare) then id", () => {
      const a = makeHome(10, "Zephyr", 8, 50_000_000);
      const b = makeHome(1, "Alpha", 8, 50_000_000);
      const c = makeHome(2, "Alpha", 8, 50_000_000); // same name as b, higher id
      const result = sortFacilities([a, b, c], "rating");
      expect(result.map((h) => h.id)).toEqual([1, 2, 10]);
    });
  });
});
