import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "../test/renderApp";

describe("AppRoutes", () => {
  it("shows the not-found page for an unknown address", () => {
    renderApp("/unknown-path");

    expect(
      screen.getByRole("heading", { name: /we can't find that page/i }),
    ).toBeInTheDocument();
  });

  it("sets the page title for the not-found page", () => {
    renderApp("/unknown-path");

    expect(document.title).toBe("Page not found | Compare Cares");
  });
});
