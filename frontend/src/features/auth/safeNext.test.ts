import { describe, expect, it } from "vitest";
import { safeNext } from "./safeNext";

describe("safeNext", () => {
  it("keeps a valid results path", () => {
    expect(safeNext("/results?suburb=North+Melbourne")).toBe(
      "/results?suburb=North+Melbourne",
    );
  });

  it("returns / for null", () => {
    expect(safeNext(null)).toBe("/");
  });

  it("returns / for an external https URL", () => {
    expect(safeNext("https://evil.com")).toBe("/");
  });

  it("returns / for a protocol-relative URL", () => {
    expect(safeNext("//evil.com")).toBe("/");
  });

  it("returns / for a backslash path", () => {
    expect(safeNext("/\\evil.com")).toBe("/");
  });

  it("returns / for a path starting with /.//", () => {
    expect(safeNext("/.//evil.com")).toBe("/");
  });
});
