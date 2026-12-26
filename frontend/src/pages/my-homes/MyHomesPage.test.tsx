import { screen } from "@testing-library/react";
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
      await screen.findByRole("heading", { name: "My home" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("My home | Compare Cares");
  });

  it("shows the My home heading", async () => {
    renderAsHomeUser();
    expect(
      await screen.findByRole("heading", { name: "My home" }),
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
});
