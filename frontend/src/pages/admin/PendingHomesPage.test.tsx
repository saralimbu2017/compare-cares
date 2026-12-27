import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { lotusListing } from "../../mocks/handlers";
import { server } from "../../mocks/server";
import { renderApp } from "../../test/renderApp";

function asAdmin() {
  server.use(
    http.get("*/api/v1/me", () =>
      HttpResponse.json({
        user: { id: 99, email: "admin@example.com", account_type: "admin" },
        csrf_token: "tok",
      }),
    ),
  );
}

const secondListing = {
  ...lotusListing,
  id: 2,
  name: "Autumn Grove",
  submitted_at: "2026-12-20T00:00:00.000Z",
};

const unknownSuburbListing = {
  ...lotusListing,
  id: 3,
  name: "Fitzroy Gardens",
  suburb: "Fitzroy",
  submitted_at: "2026-12-26T00:00:00.000Z",
};

describe("PendingHomesPage", () => {
  describe("access control", () => {
    it("shows not-found for a visitor", async () => {
      renderApp("/admin/homes");
      expect(
        await screen.findByRole("heading", { name: "We can't find that page" }),
      ).toBeInTheDocument();
    });

    it("shows not-found for a general user", async () => {
      server.use(
        http.get("*/api/v1/me", () =>
          HttpResponse.json({
            user: { id: 1, email: "sara@example.com", account_type: "general" },
            csrf_token: "tok",
          }),
        ),
      );
      renderApp("/admin/homes");
      expect(
        await screen.findByRole("heading", { name: "We can't find that page" }),
      ).toBeInTheDocument();
    });

    it("shows not-found for a home account", async () => {
      server.use(
        http.get("*/api/v1/me", () =>
          HttpResponse.json({
            user: { id: 2, email: "home@example.com", account_type: "home" },
            csrf_token: "tok",
          }),
        ),
      );
      renderApp("/admin/homes");
      expect(
        await screen.findByRole("heading", { name: "We can't find that page" }),
      ).toBeInTheDocument();
    });
  });

  describe("list", () => {
    it("sets the page title", async () => {
      asAdmin();
      renderApp("/admin/homes");
      expect(await screen.findByText("Homes to approve")).toBeInTheDocument();
      expect(document.title).toBe("Homes to approve | Compare Cares");
    });

    it("shows pending homes oldest first", async () => {
      asAdmin();
      server.use(
        http.get("*/api/v1/admin/homes", () =>
          HttpResponse.json({ homes: [lotusListing, secondListing] }),
        ),
      );
      renderApp("/admin/homes");
      const [firstCard, secondCard] = await screen.findAllByRole("article");
      expect(within(firstCard!).getByText("Autumn Grove")).toBeInTheDocument();
      expect(
        within(secondCard!).getByText("Lotus Retirement Home"),
      ).toBeInTheDocument();
    });

    it("shows name, address, contact email, cost, services, date sent on each card", async () => {
      asAdmin();
      renderApp("/admin/homes");
      await screen.findByText("Lotus Retirement Home");
      expect(screen.getByText("owner@example.com")).toBeInTheDocument();
      expect(screen.getByText("$484,500")).toBeInTheDocument();
      expect(screen.getByText(/25 Dec 2026/)).toBeInTheDocument();
    });

    it("shows Approve and Reject buttons with the home name", async () => {
      asAdmin();
      renderApp("/admin/homes");
      expect(
        await screen.findByRole("button", {
          name: "Approve Lotus Retirement Home",
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Reject Lotus Retirement Home" }),
      ).toBeInTheDocument();
    });

    it("shows a Try again button when the list fails to load", async () => {
      asAdmin();
      server.use(http.get("*/api/v1/admin/homes", () => HttpResponse.error()));
      renderApp("/admin/homes");
      expect(
        await screen.findByRole("button", { name: "Try again" }),
      ).toBeInTheDocument();
    });

    it("shows 'No homes are waiting.' when the list is empty", async () => {
      asAdmin();
      server.use(
        http.get("*/api/v1/admin/homes", () =>
          HttpResponse.json({ homes: [] }),
        ),
      );
      renderApp("/admin/homes");
      expect(
        await screen.findByText("No homes are waiting."),
      ).toBeInTheDocument();
    });

    it("shows a suburb warning when the suburb is not in the search list", async () => {
      asAdmin();
      server.use(
        http.get("*/api/v1/admin/homes", () =>
          HttpResponse.json({ homes: [unknownSuburbListing] }),
        ),
      );
      renderApp("/admin/homes");
      expect(
        await screen.findByText(
          "This suburb isn't in the search list yet, so families won't find this home.",
        ),
      ).toBeInTheDocument();
    });
  });

  describe("approving", () => {
    it("removes the card and shows a success message with focus after approving", async () => {
      asAdmin();
      const user = userEvent.setup();
      renderApp("/admin/homes");
      await user.click(
        await screen.findByRole("button", {
          name: "Approve Lotus Retirement Home",
        }),
      );
      const msg = await screen.findByText(
        "Lotus Retirement Home is approved. Families can now see it.",
      );
      expect(msg).toBeInTheDocument();
      await waitFor(() => expect(document.activeElement).toBe(msg));
      expect(
        screen.queryByRole("button", {
          name: "Approve Lotus Retirement Home",
        }),
      ).not.toBeInTheDocument();
    });

    it("shows a 'Reject instead' button after approving", async () => {
      asAdmin();
      const user = userEvent.setup();
      renderApp("/admin/homes");
      await user.click(
        await screen.findByRole("button", {
          name: "Approve Lotus Retirement Home",
        }),
      );
      expect(
        await screen.findByRole("button", { name: "Reject instead" }),
      ).toBeInTheDocument();
    });
  });

  describe("rejecting", () => {
    it("removes the card and shows a success message with focus after rejecting", async () => {
      asAdmin();
      const user = userEvent.setup();
      renderApp("/admin/homes");
      await user.click(
        await screen.findByRole("button", {
          name: "Reject Lotus Retirement Home",
        }),
      );
      const msg = await screen.findByText(
        "Lotus Retirement Home is rejected. Families can't see it.",
      );
      expect(msg).toBeInTheDocument();
      await waitFor(() => expect(document.activeElement).toBe(msg));
      expect(
        screen.queryByRole("button", {
          name: "Reject Lotus Retirement Home",
        }),
      ).not.toBeInTheDocument();
    });

    it("shows an 'Approve instead' button after rejecting", async () => {
      asAdmin();
      const user = userEvent.setup();
      renderApp("/admin/homes");
      await user.click(
        await screen.findByRole("button", {
          name: "Reject Lotus Retirement Home",
        }),
      );
      expect(
        await screen.findByRole("button", { name: "Approve instead" }),
      ).toBeInTheDocument();
    });
  });

  describe("changing a decision", () => {
    it("can reject after approving, moving focus to the new message", async () => {
      asAdmin();
      let callCount = 0;
      server.use(
        http.patch("*/api/v1/admin/homes/:id", () => {
          callCount++;
          const status = callCount === 1 ? "approved" : "rejected";
          return HttpResponse.json({ ...lotusListing, status });
        }),
      );
      const user = userEvent.setup();
      renderApp("/admin/homes");
      await user.click(
        await screen.findByRole("button", {
          name: "Approve Lotus Retirement Home",
        }),
      );
      await user.click(
        await screen.findByRole("button", { name: "Reject instead" }),
      );
      const msg = await screen.findByText(
        "Lotus Retirement Home is rejected. Families can't see it.",
      );
      await waitFor(() => expect(document.activeElement).toBe(msg));
    });
  });

  describe("failed decision", () => {
    it("keeps the card and shows an error when the request fails", async () => {
      asAdmin();
      server.use(
        http.patch("*/api/v1/admin/homes/:id", () =>
          HttpResponse.json(
            {
              error: { code: "server_error", message: "Something went wrong" },
            },
            { status: 500 },
          ),
        ),
      );
      const user = userEvent.setup();
      renderApp("/admin/homes");
      await user.click(
        await screen.findByRole("button", {
          name: "Approve Lotus Retirement Home",
        }),
      );
      expect(
        await screen.findByText("Something went wrong"),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Approve Lotus Retirement Home" }),
      ).toBeInTheDocument();
    });

    it("re-enables both buttons after a failed decision", async () => {
      asAdmin();
      server.use(
        http.patch("*/api/v1/admin/homes/:id", () =>
          HttpResponse.json(
            {
              error: { code: "server_error", message: "Something went wrong" },
            },
            { status: 500 },
          ),
        ),
      );
      const user = userEvent.setup();
      renderApp("/admin/homes");
      await user.click(
        await screen.findByRole("button", {
          name: "Approve Lotus Retirement Home",
        }),
      );
      await screen.findByText("Something went wrong");
      expect(
        screen.getByRole("button", { name: "Approve Lotus Retirement Home" }),
      ).not.toBeDisabled();
      expect(
        screen.getByRole("button", { name: "Reject Lotus Retirement Home" }),
      ).not.toBeDisabled();
    });
  });

  describe("navigation after decision", () => {
    it("does not list an approved home when navigating away and back", async () => {
      asAdmin();
      const user = userEvent.setup();
      renderApp("/admin/homes");
      await user.click(
        await screen.findByRole("button", {
          name: "Approve Lotus Retirement Home",
        }),
      );
      await screen.findByText(
        "Lotus Retirement Home is approved. Families can now see it.",
      );

      await user.click(screen.getByRole("link", { name: "Home" }));
      await screen.findByRole("heading", {
        name: /Find the right aged care home/i,
      });

      server.use(
        http.get("*/api/v1/admin/homes", () =>
          HttpResponse.json({ homes: [] }),
        ),
      );
      await user.click(screen.getByRole("link", { name: "Approve homes" }));
      expect(
        await screen.findByText("No homes are waiting."),
      ).toBeInTheDocument();
    });
  });
});
