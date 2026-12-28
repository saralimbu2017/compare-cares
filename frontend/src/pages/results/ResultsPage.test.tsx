import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { northMelbourneHomes } from "../../mocks/handlers";
import { server } from "../../mocks/server";
import { renderApp } from "../../test/renderApp";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches,
    media: "",
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  });
}

beforeEach(() => {
  mockMatchMedia(false); // phone by default
});

describe("ResultsPage", () => {
  describe("page title", () => {
    it("sets the document title on phone", async () => {
      renderApp("/results?suburb=North+Melbourne");
      // Wait for the full layout (tabs) to confirm data has arrived and the
      // <title> has been hoisted before reading document.title
      await waitFor(() =>
        expect(screen.getByRole("tablist")).toBeInTheDocument(),
      );
      expect(document.title).toBe(
        "Aged care homes in North Melbourne | Compare Cares",
      );
    });

    it("sets the document title on desktop", async () => {
      mockMatchMedia(true);
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument(),
      );
      expect(document.title).toBe(
        "Aged care homes in North Melbourne | Compare Cares",
      );
    });
  });

  describe("loading state", () => {
    it("shows the loading status text before data arrives", () => {
      renderApp("/results?suburb=North+Melbourne");
      expect(screen.getByRole("status")).toHaveTextContent(/loading homes/i);
    });

    it("shows the site header while loading", () => {
      renderApp("/results?suburb=North+Melbourne");
      expect(
        screen.getByRole("link", { name: /compare cares/i }),
      ).toBeInTheDocument();
    });

    it("shows the site footer while loading", () => {
      renderApp("/results?suburb=North+Melbourne");
      expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    });
  });

  describe("error state", () => {
    it("shows an error message and retry button when the fetch fails", async () => {
      server.use(http.get("*/api/v1/facilities", () => HttpResponse.error()));
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(screen.getByText(/couldn't load homes/i)).toBeInTheDocument(),
      );
      expect(
        screen.getByRole("button", { name: /try again/i }),
      ).toBeInTheDocument();
    });

    it("shows the site header after a fetch error", async () => {
      server.use(http.get("*/api/v1/facilities", () => HttpResponse.error()));
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(screen.getByText(/couldn't load homes/i)).toBeInTheDocument(),
      );
      expect(
        screen.getByRole("link", { name: /compare cares/i }),
      ).toBeInTheDocument();
    });

    it("shows the page heading after a fetch error", async () => {
      server.use(http.get("*/api/v1/facilities", () => HttpResponse.error()));
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(
          screen.getByRole("heading", {
            name: /aged care homes in north melbourne/i,
            level: 1,
          }),
        ).toBeInTheDocument(),
      );
    });
  });

  describe("empty state", () => {
    it("shows a no-results message when no facilities are returned", async () => {
      server.use(
        http.get("*/api/v1/facilities", () =>
          HttpResponse.json({ facilities: [] }),
        ),
      );
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(screen.getByText(/no facilities found/i)).toBeInTheDocument(),
      );
    });

    it("shows the site header when no facilities are found", async () => {
      server.use(
        http.get("*/api/v1/facilities", () =>
          HttpResponse.json({ facilities: [] }),
        ),
      );
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(screen.getByText(/no facilities found/i)).toBeInTheDocument(),
      );
      expect(
        screen.getByRole("link", { name: /compare cares/i }),
      ).toBeInTheDocument();
    });

    it("shows the page heading when no facilities are found", async () => {
      server.use(
        http.get("*/api/v1/facilities", () =>
          HttpResponse.json({ facilities: [] }),
        ),
      );
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(
          screen.getByRole("heading", {
            name: /aged care homes in north melbourne/i,
            level: 1,
          }),
        ).toBeInTheDocument(),
      );
    });
  });

  describe("redirect cases", () => {
    it("redirects to home when neither suburb nor facility is in the URL", () => {
      renderApp("/results");
      expect(
        screen.getByRole("heading", {
          name: /find the right aged care home/i,
          level: 1,
        }),
      ).toBeInTheDocument();
    });

    it("redirects to home when the suburb parameter is empty", () => {
      renderApp("/results?suburb=");
      expect(
        screen.getByRole("heading", {
          name: /find the right aged care home/i,
          level: 1,
        }),
      ).toBeInTheDocument();
    });

    it("redirects with suburb and opens the panel when only facility is in the URL", async () => {
      renderApp("/results?facility=1");
      await waitFor(() =>
        expect(screen.getByRole("dialog")).toBeInTheDocument(),
      );
      expect(
        screen.getByRole("heading", {
          name: /lotus retirement home/i,
          level: 2,
        }),
      ).toBeInTheDocument();
    });

    it("shows NotFoundPage when the facility-only URL has an unknown id", async () => {
      renderApp("/results?facility=999");
      await waitFor(() =>
        expect(screen.getByText(/can't find that page/i)).toBeInTheDocument(),
      );
    });

    it("shows an error page instead of not-found when the facility lookup has a network error", async () => {
      server.use(
        http.get("*/api/v1/facilities/:id", () => HttpResponse.error()),
      );
      renderApp("/results?facility=1");
      await waitFor(() =>
        expect(screen.getByText(/couldn't load the page/i)).toBeInTheDocument(),
      );
      expect(
        screen.queryByText(/can't find that page/i),
      ).not.toBeInTheDocument();
    });
  });

  describe("phone layout", () => {
    beforeEach(() => {
      server.use(
        http.get("*/api/v1/facilities", () =>
          HttpResponse.json({ facilities: northMelbourneHomes }),
        ),
      );
    });

    it("shows the suburb as the page heading", async () => {
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(
          screen.getByRole("heading", {
            name: "North Melbourne",
            level: 1,
          }),
        ).toBeInTheDocument(),
      );
    });

    it("has a home icon link in the page header", async () => {
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "Autumn Grove" }),
        ).toBeInTheDocument(),
      );
      expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    });

    it("shows facility names in the list", async () => {
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "Autumn Grove" }),
        ).toBeInTheDocument(),
      );
      expect(
        screen.getByRole("article", { name: "Riverside Gardens" }),
      ).toBeInTheDocument();
    });

    it("shows the compare count when 2 homes are picked", async () => {
      renderApp("/results?suburb=North+Melbourne&compare=2,3");
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "Autumn Grove" }),
        ).toBeInTheDocument(),
      );
      expect(screen.getByText(/compare \(2\/3\)/i)).toBeInTheDocument();
    });

    it("disables the compare toggle for a 4th home when 3 are already picked", async () => {
      renderApp("/results?suburb=North+Melbourne&compare=2,3,4");
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "The Elms" }),
        ).toBeInTheDocument(),
      );
      expect(
        screen.getByRole("button", { name: /\+ compare the elms/i }),
      ).toBeDisabled();
    });

    it("shows picked homes as selected when URL has compare params", async () => {
      renderApp("/results?suburb=North+Melbourne&compare=2,3");
      await waitFor(() =>
        expect(
          screen.getByRole("button", {
            name: /added to compare autumn grove/i,
          }),
        ).toBeInTheDocument(),
      );
    });

    it("opens the details panel on View details click and restores focus on close", async () => {
      const user = userEvent.setup();
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "Autumn Grove" }),
        ).toBeInTheDocument(),
      );
      const viewBtn = screen.getAllByRole("button", {
        name: /view details/i,
      })[0]!;
      await user.click(viewBtn);
      await waitFor(() =>
        expect(screen.getByRole("dialog")).toBeInTheDocument(),
      );
      await user.click(screen.getByRole("button", { name: /close details/i }));
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
      );
      expect(viewBtn).toHaveFocus();
    });

    it("switches to Facilities tab when '+ Add or change homes' is clicked on Compare tab", async () => {
      const user = userEvent.setup();
      renderApp("/results?suburb=North+Melbourne&compare=2,3");
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "Autumn Grove" }),
        ).toBeInTheDocument(),
      );
      await user.click(screen.getByRole("tab", { name: /compare/i }));
      const addBtn = screen.getByRole("button", {
        name: /add or change homes/i,
      });
      expect(addBtn).toBeInTheDocument();
      await user.click(addBtn);
      expect(screen.getByRole("tab", { name: /facilities/i })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });
  });

  describe("desktop layout", () => {
    beforeEach(() => {
      mockMatchMedia(true);
      server.use(
        http.get("*/api/v1/facilities", () =>
          HttpResponse.json({ facilities: northMelbourneHomes }),
        ),
      );
    });

    it("shows the page h1 and site header", async () => {
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "Autumn Grove" }),
        ).toBeInTheDocument(),
      );
      expect(
        screen.getByRole("heading", {
          name: /aged care homes in north melbourne/i,
          level: 1,
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /compare cares/i }),
      ).toBeInTheDocument();
    });

    it("shows the sidebar compare panel placeholder", async () => {
      renderApp("/results?suburb=North+Melbourne");
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "Autumn Grove" }),
        ).toBeInTheDocument(),
      );
      expect(screen.getByText(/at least 2 homes/i)).toBeInTheDocument();
    });
  });

  describe("sort and facility count", () => {
    describe("desktop layout", () => {
      beforeEach(() => {
        mockMatchMedia(true);
        server.use(
          http.get("*/api/v1/facilities", () =>
            HttpResponse.json({ facilities: northMelbourneHomes }),
          ),
        );
      });

      async function waitForDesktopCards() {
        await waitFor(() =>
          expect(
            screen.getByRole("article", { name: "The Elms" }),
          ).toBeInTheDocument(),
        );
      }

      it("shows facilities in highest-rated order by default", async () => {
        renderApp("/results?suburb=North+Melbourne");
        await waitForDesktopCards();
        const articles = screen.getAllByRole("article");
        expect(articles[0]).toHaveAccessibleName(/the elms/i);
        expect(articles[3]).toHaveAccessibleName(/magnolia court/i);
      });

      it("shows the facility count", async () => {
        renderApp("/results?suburb=North+Melbourne");
        await waitForDesktopCards();
        expect(screen.getByText(/4 facilities found/i)).toBeInTheDocument();
      });

      it("shows '1 facility found' for a single result", async () => {
        server.use(
          http.get("*/api/v1/facilities", () =>
            HttpResponse.json({ facilities: [northMelbourneHomes[0]] }),
          ),
        );
        renderApp("/results?suburb=North+Melbourne");
        await waitFor(() =>
          expect(
            screen.getByRole("article", { name: "Autumn Grove" }),
          ).toBeInTheDocument(),
        );
        expect(screen.getByText(/1 facility found/i)).toBeInTheDocument();
      });

      it("shows a Sort by select", async () => {
        renderApp("/results?suburb=North+Melbourne");
        await waitForDesktopCards();
        expect(screen.getByLabelText(/sort by/i)).toBeInTheDocument();
      });

      it("reorders cards and reflects the change when 'Lowest cost' is selected", async () => {
        const user = userEvent.setup();
        renderApp("/results?suburb=North+Melbourne");
        await waitForDesktopCards();
        await user.selectOptions(screen.getByLabelText(/sort by/i), "cost");
        const articles = screen.getAllByRole("article");
        expect(articles[0]).toHaveAccessibleName(/magnolia court/i);
        expect(screen.getByLabelText(/sort by/i)).toHaveValue("cost");
      });

      it("sorts by services when ?sort=services is in the URL", async () => {
        renderApp("/results?suburb=North+Melbourne&sort=services");
        await waitForDesktopCards();
        const articles = screen.getAllByRole("article");
        expect(articles[0]).toHaveAccessibleName(/the elms/i);
        expect(articles[1]).toHaveAccessibleName(/riverside gardens/i);
      });

      it("treats an unknown sort value as the default (highest rated)", async () => {
        renderApp("/results?suburb=North+Melbourne&sort=unknown");
        await waitForDesktopCards();
        const articles = screen.getAllByRole("article");
        expect(articles[0]).toHaveAccessibleName(/the elms/i);
      });

      it("keeps compare picks when the sort changes", async () => {
        const user = userEvent.setup();
        renderApp("/results?suburb=North+Melbourne&compare=2,3");
        await waitForDesktopCards();
        await user.selectOptions(screen.getByLabelText(/sort by/i), "cost");
        expect(
          screen.getByRole("button", {
            name: /added to compare autumn grove/i,
          }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole("button", {
            name: /added to compare riverside gardens/i,
          }),
        ).toBeInTheDocument();
      });
    });

    describe("phone layout", () => {
      beforeEach(() => {
        server.use(
          http.get("*/api/v1/facilities", () =>
            HttpResponse.json({ facilities: northMelbourneHomes }),
          ),
        );
      });

      async function waitForPhoneCards() {
        await waitFor(() =>
          expect(
            screen.getByRole("article", { name: "The Elms" }),
          ).toBeInTheDocument(),
        );
      }

      it("shows the homes count", async () => {
        renderApp("/results?suburb=North+Melbourne");
        await waitForPhoneCards();
        expect(screen.getByText(/4 homes found/i)).toBeInTheDocument();
      });

      it("shows '1 home found' for a single result", async () => {
        server.use(
          http.get("*/api/v1/facilities", () =>
            HttpResponse.json({ facilities: [northMelbourneHomes[0]] }),
          ),
        );
        renderApp("/results?suburb=North+Melbourne");
        await waitFor(() =>
          expect(
            screen.getByRole("article", { name: "Autumn Grove" }),
          ).toBeInTheDocument(),
        );
        expect(screen.getByText(/1 home found/i)).toBeInTheDocument();
      });

      it("shows a Sort by select", async () => {
        renderApp("/results?suburb=North+Melbourne");
        await waitForPhoneCards();
        expect(screen.getByLabelText(/sort by/i)).toBeInTheDocument();
      });
    });
  });

  describe("breadcrumb (desktop only)", () => {
    beforeEach(() => {
      mockMatchMedia(true);
      server.use(
        http.get("*/api/v1/facilities", () =>
          HttpResponse.json({ facilities: northMelbourneHomes }),
        ),
      );
    });

    async function waitForDesktopCards() {
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "The Elms" }),
        ).toBeInTheDocument(),
      );
    }

    it("shows a 'Home' breadcrumb link to '/'", async () => {
      renderApp("/results?suburb=North+Melbourne");
      await waitForDesktopCards();
      const nav = screen.getByRole("navigation", { name: /breadcrumb/i });
      expect(within(nav).getByRole("link", { name: "Home" })).toHaveAttribute(
        "href",
        "/",
      );
    });

    it("shows 'Search results' with aria-current='page' in the breadcrumb", async () => {
      renderApp("/results?suburb=North+Melbourne");
      await waitForDesktopCards();
      const nav = screen.getByRole("navigation", { name: /breadcrumb/i });
      expect(within(nav).getByText("Search results")).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    it("shows a 'Change suburb' link to '/'", async () => {
      renderApp("/results?suburb=North+Melbourne");
      await waitForDesktopCards();
      expect(
        screen.getByRole("link", { name: /change suburb/i }),
      ).toHaveAttribute("href", "/");
    });
  });

  describe("compare panel hint (desktop only)", () => {
    beforeEach(() => {
      mockMatchMedia(true);
      server.use(
        http.get("*/api/v1/facilities", () =>
          HttpResponse.json({ facilities: northMelbourneHomes }),
        ),
      );
    });

    async function waitForDesktopCards() {
      await waitFor(() =>
        expect(
          screen.getByRole("article", { name: "The Elms" }),
        ).toBeInTheDocument(),
      );
    }

    it("shows 'Add up to 3 homes to compare' with fewer than 3 picks", async () => {
      renderApp("/results?suburb=North+Melbourne&compare=2,3");
      await waitForDesktopCards();
      expect(screen.getByRole("status")).toHaveTextContent(
        /add up to 3 homes to compare/i,
      );
    });

    it("shows the limit message when 3 homes are picked", async () => {
      renderApp("/results?suburb=North+Melbourne&compare=2,3,4");
      await waitForDesktopCards();
      expect(screen.getByRole("status")).toHaveTextContent(/limit reached/i);
    });
  });
});
