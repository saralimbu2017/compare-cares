import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { server } from "../../mocks/server";
import { AccountLinks } from "./AccountLinks";

function renderAccountLinks() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <AccountLinks />
        </MemoryRouter>
      </QueryClientProvider>,
    ),
  };
}

describe("AccountLinks", () => {
  it("shows nothing while the user is loading", () => {
    server.use(http.get("*/api/v1/me", () => new Promise(() => {})));
    renderAccountLinks();
    expect(
      screen.queryByRole("link", { name: "Log in" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Log out" }),
    ).not.toBeInTheDocument();
  });

  it("shows Log in and Sign up for a visitor", async () => {
    renderAccountLinks();
    expect(
      await screen.findByRole("link", { name: "Log in" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign up" })).toBeInTheDocument();
  });

  it("shows the user's email and Log out for a general user", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 1, email: "sara@example.com", account_type: "general" },
          csrf_token: "tok",
        }),
      ),
    );
    renderAccountLinks();
    expect(await screen.findByText("sara@example.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("shows My home and Log out for a home account", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 2, email: "home@example.com", account_type: "home" },
          csrf_token: "tok",
        }),
      ),
    );
    renderAccountLinks();
    expect(
      await screen.findByRole("link", { name: "My home" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("shows Approve homes and Log out for an admin", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 3, email: "admin@example.com", account_type: "admin" },
          csrf_token: "tok",
        }),
      ),
    );
    renderAccountLinks();
    expect(
      await screen.findByRole("link", { name: "Approve homes" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("shows an error when log out fails", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 1, email: "sara@example.com", account_type: "general" },
          csrf_token: "tok",
        }),
      ),
      http.delete("*/api/v1/session", () => HttpResponse.error()),
    );
    renderAccountLinks();
    await screen.findByRole("button", { name: "Log out" });
    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(
      await screen.findByText("We couldn't log you out. Please try again."),
    ).toBeInTheDocument();
  });

  it("logs out and shows visitor links when Log out is clicked", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: { id: 1, email: "sara@example.com", account_type: "general" },
          csrf_token: "tok",
        }),
      ),
    );
    renderAccountLinks();
    await screen.findByRole("button", { name: "Log out" });

    // Switch the /me handler to visitor so any subsequent query returns null
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({ user: null, csrf_token: "tok" }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(
      await screen.findByRole("link", { name: "Log in" }),
    ).toBeInTheDocument();
  });
});
