import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "../../mocks/server";
import { renderApp } from "../../test/renderApp";

describe("HomePage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  it("sets the page title", () => {
    renderApp("/");

    expect(document.title).toBe(
      "Compare Cares | Find aged care homes in Melbourne",
    );
  });

  it("has exactly one h1", () => {
    renderApp("/");

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("has the suburb search form", () => {
    renderApp("/");

    expect(screen.getByRole("search")).toBeInTheDocument();
  });

  it("has three How it works steps in order", () => {
    renderApp("/");

    const heading = screen.getByRole("heading", { name: "How it works" });
    const section = heading.closest("section")!;
    const steps = within(section).getAllByRole("heading", { level: 3 });

    expect(steps.map((h) => h.textContent)).toEqual([
      "Search your area",
      "Compare side by side",
      "Share your shortlist",
    ]);
  });

  it("has the sign-up link for visitors", async () => {
    renderApp("/");

    expect(
      await screen.findByRole("link", { name: /create a free account/i }),
    ).toHaveAttribute("href", "/signup?type=home");
  });

  it("hides the sign-up banner for logged-in users", async () => {
    server.use(
      http.get("*/api/v1/me", () =>
        HttpResponse.json({
          user: {
            id: 1,
            name: null,
            email: "sara@example.com",
            account_type: "general",
          },
          csrf_token: "tok",
        }),
      ),
    );
    renderApp("/");
    await screen.findByRole("button", { name: "Log out" });
    expect(
      screen.queryByRole("link", { name: /create a free account/i }),
    ).not.toBeInTheDocument();
  });

  it("scrolls to the how-it-works section when the header link is clicked", async () => {
    const user = userEvent.setup();
    renderApp("/");

    const section = document.getElementById("how-it-works")!;
    const scrollIntoView = vi.fn();
    section.scrollIntoView = scrollIntoView;

    await user.click(screen.getByRole("link", { name: /how it works/i }));

    expect(scrollIntoView).toHaveBeenCalled();
  });
});
