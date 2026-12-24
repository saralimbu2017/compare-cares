import { describe, expect, it } from "vitest";
import { formatMoney } from "./formatMoney";

describe("formatMoney", () => {
  it("formats a whole-dollar amount with a dollar sign and commas", () => {
    expect(formatMoney(48_450_000)).toBe("$484,500");
  });

  it("formats zero cents as $0", () => {
    expect(formatMoney(0)).toBe("$0");
  });

  it("formats 100 cents as $1", () => {
    expect(formatMoney(100)).toBe("$1");
  });

  it("formats a large round amount with commas", () => {
    expect(formatMoney(100_000_000)).toBe("$1,000,000");
  });
});
