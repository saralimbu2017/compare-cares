import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { lotusListing } from "../../mocks/handlers";
import { server } from "../../mocks/server";
import { renderApp } from "../../test/renderApp";

function renderAsHomeUser() {
  server.use(
    http.get("*/api/v1/me", () =>
      HttpResponse.json({
        user: { id: 1, email: "owner@example.com", account_type: "home" },
        csrf_token: "tok",
      }),
    ),
  );
  return renderApp("/my-homes");
}

describe("MyHomesPage", () => {
  it("sets the page title", async () => {
    renderAsHomeUser();
    expect(
      await screen.findByRole("heading", { name: "My home Approval" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("My home | Compare Cares");
  });

  it("shows the My home Approval heading", async () => {
    renderAsHomeUser();
    expect(
      await screen.findByRole("heading", { name: "My home Approval" }),
    ).toBeInTheDocument();
  });

  it("redirects a visitor to the login page", async () => {
    renderApp("/my-homes");
    expect(
      await screen.findByRole("heading", { name: "Log in" }),
    ).toBeInTheDocument();
  });

  it("lists the user's homes by name", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 1, email: "owner@example.com", account_type: "home" },
          csrf_token: "tok",
        }),
      ),
      http.get("*/api/v1/my-homes", () =>
        HttpResponse.json({ homes: [lotusListing] }),
      ),
    );
    renderApp("/my-homes");
    expect(
      await screen.findByText("Lotus Retirement Home"),
    ).toBeInTheDocument();
  });

  it("goes to the home page after logging out", async () => {
    renderAsHomeUser();
    const user = userEvent.setup();
    await screen.findByRole("button", { name: "Log out" });
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({ user: null, csrf_token: "tok" }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(
      await screen.findByRole("heading", {
        name: /Find the right aged care home/i,
      }),
    ).toBeInTheDocument();
  });

  it("does not show the previous owner's homes when a second home logs in and the list fails", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 1, email: "owner1@example.com", account_type: "home" },
          csrf_token: "tok",
        }),
      ),
      http.get("*/api/v1/my-homes", () =>
        HttpResponse.json({ homes: [lotusListing] }),
      ),
    );
    const user = userEvent.setup();
    renderApp("/my-homes");
    expect(
      await screen.findByText("Lotus Retirement Home"),
    ).toBeInTheDocument();

    // Owner1 logs out — this must clear the my-homes cache
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({ user: null, csrf_token: "tok" }),
      ),
    );
    await user.click(await screen.findByRole("button", { name: "Log out" }));
    await screen.findByRole("link", { name: "Log in" });

    // Navigate to the login page (visitor me → no redirect)
    await user.click(screen.getByRole("link", { name: "Log in" }));
    await screen.findByLabelText("Email");

    // Owner2's list request will fail
    server.use(http.get("*/api/v1/my-homes", () => HttpResponse.error()));

    await user.type(screen.getByLabelText("Email"), "owner2@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");

    // Now set up owner2's session and me responses, then submit
    server.use(
      http.post("*/api/v1/session", () =>
        HttpResponse.json({
          user: { id: 2, email: "owner2@example.com", account_type: "home" },
          csrf_token: "new-tok",
        }),
      ),
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 2, email: "owner2@example.com", account_type: "home" },
          csrf_token: "new-tok",
        }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Log in" }));

    // Redirected to /my-homes; owner1's homes must not appear
    expect(
      await screen.findByRole("heading", { name: "My home Approval" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Lotus Retirement Home")).not.toBeInTheDocument();
  });
});
