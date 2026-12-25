import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "./SiteHeader";

describe('SiteHeader with basename "/app/"', () => {
  it('the "How it works" link goes to /app/#how-it-works', () => {
    render(
      <MemoryRouter basename="/app/" initialEntries={["/app/"]}>
        <SiteHeader currentPath="/" />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: /how it works/i })).toHaveAttribute(
      "href",
      "/app/#how-it-works",
    );
  });
});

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

    it("renders a 'How it works' link to /#how-it-works", () => {
      renderHeader("/");
      expect(
        screen.getByRole("link", { name: /how it works/i }),
      ).toHaveAttribute("href", "/#how-it-works");
    });

    it("renders an 'About' link to /about", () => {
      renderHeader("/");
      expect(screen.getByRole("link", { name: /about/i })).toHaveAttribute(
        "href",
        "/about",
      );
    });

    it("renders a 'Contact us' link to /contact", () => {
      renderHeader("/");
      expect(screen.getByRole("link", { name: /contact us/i })).toHaveAttribute(
        "href",
        "/contact",
      );
    });

    it("renders a 'Log in' link to /login", () => {
      renderHeader("/");
      expect(screen.getByRole("link", { name: /log in/i })).toHaveAttribute(
        "href",
        "/login",
      );
    });

    it("renders a 'Sign up' link to /signup", () => {
      renderHeader("/");
      expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute(
        "href",
        "/signup",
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
