import { describe, expect, it } from "vitest";
import { groupServices } from "./serviceGroups";

describe("groupServices", () => {
  it("places physio services in Care", () => {
    const result = groupServices(["Physio Therapy", "Podiatry"]);
    expect(result.get("Care")).toEqual(["Physio Therapy", "Podiatry"]);
  });

  it("places Food in Living and Gym in Lifestyle", () => {
    const result = groupServices(["Food", "Gym"]);
    expect(result.get("Living")).toEqual(["Food"]);
    expect(result.get("Lifestyle")).toEqual(["Gym"]);
  });

  it("puts unknown services in Other", () => {
    const result = groupServices(["Massage"]);
    expect(result.get("Other")).toEqual(["Massage"]);
  });

  it("omits groups that have no services", () => {
    const result = groupServices(["Food"]);
    expect(result.has("Care")).toBe(false);
    expect(result.has("Lifestyle")).toBe(false);
    expect(result.has("Other")).toBe(false);
  });

  it("preserves the standard order Care → Living → Lifestyle → Other", () => {
    const result = groupServices(["Gym", "Podiatry", "Food", "Massage"]);
    expect([...result.keys()]).toEqual([
      "Care",
      "Living",
      "Lifestyle",
      "Other",
    ]);
  });

  it("returns an empty map for no services", () => {
    const result = groupServices([]);
    expect(result.size).toBe(0);
  });

  it("gives every service in Service::NAMES a group other than Other", () => {
    const allServices = [
      "Food",
      "Room",
      "Physio Therapy",
      "Gym",
      "Housekeeping",
      "Movie Theatre",
      "Swimming Pool",
      "Outings",
      "Bowling",
      "Library and Internet",
    ];
    const result = groupServices(allServices);
    expect(result.has("Other")).toBe(false);
  });
});
