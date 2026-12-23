import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "./SiteHeader";

function renderHeader(currentPath = "/") {
  return render(
    <MemoryRouter>
      <SiteHeader currentPath={currentPath} />
      <main id="main">content</main>
    </MemoryRouter>,
  );
}

describe("SiteHeader", () => {
  describe("links", () => {
    it("renders a logo link to /", () => {
      renderHeader("/");
      expect(
        screen.getByRole("link", { name: /compare cares/i }),
      ).toHaveAttribute("href", "/");
    });

    it("renders a Home nav link to /", () => {
      renderHeader("/");
      expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
        "href",
        "/",
      );
    });
  });

  describe("aria-current", () => {
    it("marks Home as current when path is /", () => {
      renderHeader("/");
      expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    it("does not mark Home as current on any other path", () => {
      renderHeader("/search");
      expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
        "aria-current",
      );
    });
  });

  describe("skip link", () => {
    it("points to #main", () => {
      renderHeader("/");
      expect(
        screen.getByRole("link", { name: /skip to main/i }),
      ).toHaveAttribute("href", "#main");
    });

    it("is the first element reached by Tab", async () => {
      const user = userEvent.setup();
      renderHeader("/");
      await user.tab();
      expect(document.activeElement).toHaveAttribute("href", "#main");
    });
  });
});
