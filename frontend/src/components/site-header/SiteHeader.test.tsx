import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "./SiteHeader";

describe('SiteHeader with basename "/app/"', () => {
  it('the "How it works" link goes to /app/#how-it-works', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter basename="/app/" initialEntries={["/app/"]}>
          <SiteHeader currentPath="/" />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("link", { name: /how it works/i })).toHaveAttribute(
      "href",
      "/app/#how-it-works",
    );
  });
});

function renderHeader(currentPath = "/") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <SiteHeader currentPath={currentPath} />
        <main id="main">content</main>
      </MemoryRouter>
    </QueryClientProvider>,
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

    it("shows 'About' as text, not a link", () => {
      renderHeader("/");
      expect(screen.getByText("About")).toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: /about/i }),
      ).not.toBeInTheDocument();
    });

    it("shows 'Contact us' as text, not a link", () => {
      renderHeader("/");
      expect(screen.getByText("Contact us")).toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: /contact us/i }),
      ).not.toBeInTheDocument();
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
