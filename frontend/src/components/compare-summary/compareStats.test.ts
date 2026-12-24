import { describe, expect, it } from "vitest";
import type { Facility } from "../../api/client";
import {
  costScaleCents,
  highestRated,
  lowestCost,
  mostServices,
} from "./compareStats";

const lotus: Facility = {
  id: 1,
  name: "Lotus Retirement Home",
  suburb: "North Melbourne",
  street_address: null,
  image_url: null,
  rating: 9,
  cost_cents: 48_450_000,
  currency: "AUD",
  services: ["Food", "Gym", "Library"],
};

const roses: Facility = {
  id: 2,
  name: "Roses Resthome",
  suburb: "North Melbourne",
  street_address: null,
  image_url: null,
  rating: 6,
  cost_cents: 55_000_000,
  currency: "AUD",
  services: ["Food", "Gym"],
};

const sunrise: Facility = {
  id: 3,
  name: "Sunrise Lodge",
  suburb: "North Melbourne",
  street_address: null,
  image_url: null,
  rating: 9,
  cost_cents: 48_450_000,
  currency: "AUD",
  services: ["Food"],
};

describe("highestRated", () => {
  it("returns the name and rating of the top-rated home", () => {
    const result = highestRated([lotus, roses]);
    expect(result.names).toEqual(["Lotus Retirement Home"]);
    expect(result.value).toBe(9);
  });

  it("returns all tied names when two homes share the top rating", () => {
    const result = highestRated([lotus, sunrise, roses]);
    expect(result.names).toEqual(["Lotus Retirement Home", "Sunrise Lodge"]);
    expect(result.value).toBe(9);
  });
});

describe("lowestCost", () => {
  it("returns the name and cost of the cheapest home", () => {
    const result = lowestCost([lotus, roses]);
    expect(result.names).toEqual(["Lotus Retirement Home"]);
    expect(result.value).toBe(48_450_000);
  });

  it("returns all tied names when two homes share the lowest cost", () => {
    const result = lowestCost([lotus, sunrise]);
    expect(result.names).toEqual(["Lotus Retirement Home", "Sunrise Lodge"]);
    expect(result.value).toBe(48_450_000);
  });
});

describe("mostServices", () => {
  it("returns the name and count for the home with the most services", () => {
    const result = mostServices([lotus, roses]);
    expect(result.names).toEqual(["Lotus Retirement Home"]);
    expect(result.value).toBe(3);
  });

  it("returns all tied names when two homes share the most services", () => {
    const extended = { ...roses, services: ["Food", "Gym", "Library"] };
    const result = mostServices([lotus, extended]);
    expect(result.names).toEqual(["Lotus Retirement Home", "Roses Resthome"]);
    expect(result.value).toBe(3);
  });
});

describe("costScaleCents", () => {
  it("rounds the highest cost up to the next $100,000", () => {
    expect(costScaleCents([lotus, roses])).toBe(60_000_000);
  });

  it("does not round up when the cost is already a multiple of $100,000", () => {
    const exact = { ...lotus, cost_cents: 50_000_000 };
    expect(costScaleCents([exact])).toBe(50_000_000);
  });

  it("handles a single home", () => {
    expect(costScaleCents([lotus])).toBe(50_000_000);
  });
});
