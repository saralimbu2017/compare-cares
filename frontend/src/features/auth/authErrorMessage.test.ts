import { describe, expect, it } from "vitest";
import { ApiError } from "../../api/client";
import { authErrorMessage } from "./authErrorMessage";

describe("authErrorMessage", () => {
  it("returns the API message for a 401", () => {
    const err = new ApiError(
      401,
      "invalid_credentials",
      "Invalid email or password",
    );
    expect(authErrorMessage(err)).toBe("Invalid email or password");
  });

  it("returns the API message for a 422", () => {
    const err = new ApiError(
      422,
      "validation_failed",
      "Email has already been taken",
    );
    expect(authErrorMessage(err)).toBe("Email has already been taken");
  });

  it("returns a session-expired message for a 403", () => {
    const err = new ApiError(403, "invalid_csrf_token", "CSRF token mismatch");
    expect(authErrorMessage(err)).toBe(
      "Your session has expired. Please try again.",
    );
  });

  it("returns a generic message for a 500", () => {
    const err = new ApiError(500, "unknown", "Internal server error");
    expect(authErrorMessage(err)).toBe(
      "Something went wrong. Please try again.",
    );
  });

  it("returns a generic message for a network error", () => {
    expect(authErrorMessage(new Error("Failed to fetch"))).toBe(
      "Something went wrong. Please try again.",
    );
  });
});
