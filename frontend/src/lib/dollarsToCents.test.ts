import { describe, expect, it } from "vitest";
import { dollarsToCents } from "./dollarsToCents";

describe("dollarsToCents", () => {
  it("converts 484500 to 48450000", () => {
    expect(dollarsToCents("484500")).toBe(48_450_000);
  });

  it("converts $484,500 to 48450000", () => {
    expect(dollarsToCents("$484,500")).toBe(48_450_000);
  });

  it("converts 19.99 to 1999", () => {
    expect(dollarsToCents("19.99")).toBe(1999);
  });

  it("converts 0 to 0", () => {
    expect(dollarsToCents("0")).toBe(0);
  });

  it("returns null for an empty string", () => {
    expect(dollarsToCents("")).toBeNull();
  });

  it("returns null for -5", () => {
    expect(dollarsToCents("-5")).toBeNull();
  });

  it("returns null for 'lots'", () => {
    expect(dollarsToCents("lots")).toBeNull();
  });

  it("returns null for 4,84500 (wrong comma grouping)", () => {
    expect(dollarsToCents("4,84500")).toBeNull();
  });

  it("returns null for 1.005 (three decimal places)", () => {
    expect(dollarsToCents("1.005")).toBeNull();
  });
});
