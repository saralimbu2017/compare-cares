import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { server } from "../../mocks/server";
import { ReviewSection } from "./ReviewSection";

function renderReviewSection(
  facilityId = 1,
  initialPath = "/results?suburb=North+Melbourne&facility=1",
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <ReviewSection facilityId={facilityId} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function asGeneralUser() {
  server.use(
    http.get("*/api/v1/me", () =>
      HttpResponse.json({
        user: { id: 1, email: "sara@example.com", account_type: "general" },
        csrf_token: "tok",
      }),
    ),
  );
}

describe("ReviewSection", () => {
  describe("review list", () => {
    it("shows the review count in the heading", async () => {
      server.use(
        http.get("*/api/v1/facilities/1/reviews", () =>
          HttpResponse.json({
            reviews: [
              {
                id: 1,
                author_name: "a@example.com",
                body: "First",
                created_at: "2026-12-24T00:00:00.000Z",
              },
              {
                id: 2,
                author_name: "b@example.com",
                body: "Second",
                created_at: "2026-12-25T00:00:00.000Z",
              },
            ],
          }),
        ),
      );
      renderReviewSection();
      expect(
        await screen.findByRole("heading", { name: "Reviews (2)" }),
      ).toBeInTheDocument();
    });

    it("lists reviews newest first with author name and formatted date", async () => {
      server.use(
        http.get("*/api/v1/facilities/1/reviews", () =>
          HttpResponse.json({
            reviews: [
              {
                id: 2,
                author_name: "b@example.com",
                body: "Newer review",
                created_at: "2026-12-26T00:00:00.000Z",
              },
              {
                id: 1,
                author_name: "a@example.com",
                body: "Older review",
                created_at: "2026-12-25T00:00:00.000Z",
              },
            ],
          }),
        ),
      );
      renderReviewSection();
      const items = await screen.findAllByRole("listitem");
      expect(items[0]).toHaveTextContent("b@example.com");
      expect(items[0]).toHaveTextContent("26 Dec 2026");
      expect(items[1]).toHaveTextContent("a@example.com");
      expect(items[1]).toHaveTextContent("25 Dec 2026");
    });

    it("shows 'No reviews yet.' when there are none", async () => {
      renderReviewSection();
      expect(await screen.findByText("No reviews yet.")).toBeInTheDocument();
    });

    it("shows <b>hi</b> as typed, not as HTML", async () => {
      server.use(
        http.get("*/api/v1/facilities/1/reviews", () =>
          HttpResponse.json({
            reviews: [
              {
                id: 1,
                author_name: "user@example.com",
                body: "<b>hi</b>",
                created_at: "2026-12-25T00:00:00.000Z",
              },
            ],
          }),
        ),
      );
      renderReviewSection();
      expect(await screen.findByText("<b>hi</b>")).toBeInTheDocument();
    });

    it("shows an error message and Try again when reviews fail to load", async () => {
      server.use(
        http.get("*/api/v1/facilities/1/reviews", () => HttpResponse.error()),
      );
      renderReviewSection();
      expect(
        await screen.findByText(/couldn't load the reviews/i),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Try again" }),
      ).toBeInTheDocument();
    });
  });

  describe("form visibility by user type", () => {
    it("shows the write-a-review form with the fallback name for a general user with no name", async () => {
      asGeneralUser();
      renderReviewSection();
      expect(
        await screen.findByLabelText("Write a review"),
      ).toBeInTheDocument();
      expect(screen.getByText(/Compare Cares user/)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Post review" }),
      ).toBeInTheDocument();
    });

    it("shows a character count out of 1,000", async () => {
      asGeneralUser();
      const user = userEvent.setup();
      renderReviewSection();
      await screen.findByLabelText("Write a review");
      expect(screen.getByText("0 / 1,000")).toBeInTheDocument();
      await user.type(screen.getByLabelText("Write a review"), "Hello");
      expect(screen.getByText("5 / 1,000")).toBeInTheDocument();
    });

    it("shows a Log in link with ?next= for a visitor", async () => {
      renderReviewSection(1, "/results?suburb=North+Melbourne&facility=1");
      await screen.findByText("No reviews yet.");
      const link = screen.getByRole("link", { name: "Log in" });
      expect(link.getAttribute("href")).toContain(
        "/login?next=%2Fresults%3Fsuburb%3DNorth%2BMelbourne%26facility%3D1",
      );
    });

    it("shows no review form for a home account", async () => {
      server.use(
        http.get("*/api/v1/me", () =>
          HttpResponse.json({
            user: { id: 2, email: "home@example.com", account_type: "home" },
            csrf_token: "tok",
          }),
        ),
      );
      renderReviewSection();
      await screen.findByText("No reviews yet.");
      expect(screen.queryByLabelText("Write a review")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: "Log in" }),
      ).not.toBeInTheDocument();
    });

    it("shows no review form for an admin account", async () => {
      server.use(
        http.get("*/api/v1/me", () =>
          HttpResponse.json({
            user: { id: 3, email: "admin@example.com", account_type: "admin" },
            csrf_token: "tok",
          }),
        ),
      );
      renderReviewSection();
      await screen.findByText("No reviews yet.");
      expect(screen.queryByLabelText("Write a review")).not.toBeInTheDocument();
    });

    it("shows the user's name (not email) in the reviewer note", async () => {
      server.use(
        http.get("*/api/v1/me", () =>
          HttpResponse.json({
            user: {
              id: 1,
              name: "Sara Limu",
              email: "sara@example.com",
              account_type: "general",
            },
            csrf_token: "tok",
          }),
        ),
      );
      renderReviewSection();
      expect(
        await screen.findByLabelText("Write a review"),
      ).toBeInTheDocument();
      expect(screen.getByText(/Sara Limu.*will be shown/)).toBeInTheDocument();
    });
  });

  describe("posting a review", () => {
    it("shows an error when the review body is empty", async () => {
      asGeneralUser();
      const user = userEvent.setup();
      renderReviewSection();
      await user.click(
        await screen.findByRole("button", { name: "Post review" }),
      );
      expect(
        screen.getByText("Write something before you post"),
      ).toBeInTheDocument();
    });

    it("shows the thank-you message, moves focus, and refetches after posting", async () => {
      asGeneralUser();
      let fetchCount = 0;
      server.use(
        http.get("*/api/v1/facilities/1/reviews", () => {
          fetchCount++;
          if (fetchCount === 1) return HttpResponse.json({ reviews: [] });
          return HttpResponse.json({
            reviews: [
              {
                id: 1,
                author_name: "sara@example.com",
                body: "Great place!",
                created_at: "2026-12-25T00:00:00.000Z",
              },
            ],
          });
        }),
        http.post("*/api/v1/facilities/1/reviews", () =>
          HttpResponse.json(
            {
              id: 1,
              author_name: "sara@example.com",
              body: "Great place!",
              created_at: "2026-12-25T00:00:00.000Z",
            },
            { status: 201 },
          ),
        ),
      );
      const user = userEvent.setup();
      renderReviewSection();
      await user.type(
        await screen.findByLabelText("Write a review"),
        "Great place!",
      );
      await user.click(screen.getByRole("button", { name: "Post review" }));
      const thanks = await screen.findByText("Thanks, your review is posted.");
      expect(document.activeElement).toBe(thanks);
      expect(await screen.findByText("Great place!")).toBeInTheDocument();
    });

    it("shows the API message and hides the form on already_reviewed", async () => {
      asGeneralUser();
      server.use(
        http.post("*/api/v1/facilities/1/reviews", () =>
          HttpResponse.json(
            {
              error: {
                code: "already_reviewed",
                message: "You have already reviewed this home",
              },
            },
            { status: 422 },
          ),
        ),
      );
      const user = userEvent.setup();
      renderReviewSection();
      await user.type(
        await screen.findByLabelText("Write a review"),
        "My review",
      );
      await user.click(screen.getByRole("button", { name: "Post review" }));
      expect(
        await screen.findByText("You have already reviewed this home"),
      ).toBeInTheDocument();
      expect(screen.queryByLabelText("Write a review")).not.toBeInTheDocument();
    });

    it("shows the login link and keeps the textarea text on a 401", async () => {
      asGeneralUser();
      server.use(
        http.post("*/api/v1/facilities/1/reviews", () =>
          HttpResponse.json(
            {
              error: {
                code: "not_logged_in",
                message: "You must be logged in",
              },
            },
            { status: 401 },
          ),
        ),
      );
      const user = userEvent.setup();
      renderReviewSection();
      await user.type(
        await screen.findByLabelText("Write a review"),
        "My review text",
      );
      await user.click(screen.getByRole("button", { name: "Post review" }));
      expect(
        await screen.findByRole("link", { name: "Log in again" }),
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Write a review")).toHaveValue(
        "My review text",
      );
    });

    it("shows the session-expired message without a link on a 403 csrf token error", async () => {
      asGeneralUser();
      server.use(
        http.post("*/api/v1/facilities/1/reviews", () =>
          HttpResponse.json(
            {
              error: {
                code: "invalid_csrf_token",
                message: "CSRF token expired",
              },
            },
            { status: 403 },
          ),
        ),
      );
      const user = userEvent.setup();
      renderReviewSection();
      await user.type(
        await screen.findByLabelText("Write a review"),
        "My review",
      );
      await user.click(screen.getByRole("button", { name: "Post review" }));
      expect(
        await screen.findByText("Your session has expired. Please try again."),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: "Log in again" }),
      ).not.toBeInTheDocument();
    });

    it("shows the API message on a non-csrf 403", async () => {
      asGeneralUser();
      server.use(
        http.post("*/api/v1/facilities/1/reviews", () =>
          HttpResponse.json(
            {
              error: {
                code: "forbidden",
                message: "You cannot review a home you own",
              },
            },
            { status: 403 },
          ),
        ),
      );
      const user = userEvent.setup();
      renderReviewSection();
      await user.type(
        await screen.findByLabelText("Write a review"),
        "My review",
      );
      await user.click(screen.getByRole("button", { name: "Post review" }));
      expect(
        await screen.findByText("You cannot review a home you own"),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: "Log in again" }),
      ).not.toBeInTheDocument();
    });
  });
});
