import { describe, expect, it } from "vitest";
import { ApiError } from "../api/client";
import { createQueryClient } from "./queryClient";

function getRetry() {
  const qc = createQueryClient();
  const retry = qc.getDefaultOptions().queries?.retry;
  if (typeof retry !== "function")
    throw new Error("retry should be a function");
  return retry;
}

describe("createQueryClient retry", () => {
  it("retries a 5xx twice more", () => {
    const retry = getRetry();
    const err = new ApiError(500, "unknown", "Server error");
    expect(retry(0, err)).toBe(true);
    expect(retry(1, err)).toBe(true);
    expect(retry(2, err)).toBe(false);
  });

  it("never retries a 4xx", () => {
    const retry = getRetry();
    expect(retry(0, new ApiError(404, "not_found", "Not found"))).toBe(false);
    expect(retry(0, new ApiError(422, "unknown", "Validation error"))).toBe(
      false,
    );
  });

  it("retries a lost connection twice more", () => {
    const retry = getRetry();
    const err = new TypeError("Failed to fetch");
    expect(retry(0, err)).toBe(true);
    expect(retry(1, err)).toBe(true);
    expect(retry(2, err)).toBe(false);
  });
});
