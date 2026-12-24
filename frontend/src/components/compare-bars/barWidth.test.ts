import { describe, expect, it } from "vitest";
import { barWidth } from "./barWidth";

describe("barWidth", () => {
  it("returns the percentage when value is within range", () => {
    expect(barWidth(5, 10)).toBe(50);
  });

  it("clamps to 2 when value is 0", () => {
    expect(barWidth(0, 10)).toBe(2);
  });

  it("clamps to 2 when max is 0", () => {
    expect(barWidth(5, 0)).toBe(2);
  });

  it("clamps to 100 when value exceeds max", () => {
    expect(barWidth(15, 10)).toBe(100);
  });

  it("returns 100 for a value equal to max", () => {
    expect(barWidth(10, 10)).toBe(100);
  });

  it("returns at least 2 for a very small but non-zero value", () => {
    expect(barWidth(1, 1_000_000)).toBe(2);
  });
});
