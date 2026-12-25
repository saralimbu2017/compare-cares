import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

  it("has the sign-up link", () => {
    renderApp("/");

    expect(
      screen.getByRole("link", { name: /create a free account/i }),
    ).toHaveAttribute("href", "/signup");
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
