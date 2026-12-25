import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router";
import { ScrollManager } from "./ScrollManager";

function NavButton({ to, label }: { to: string; label: string }) {
  const navigate = useNavigate();
  return <button onClick={() => navigate(to)}>{label}</button>;
}

function setup(initialPath: string) {
  const scrollTo = vi.fn();
  window.scrollTo = scrollTo;
  HTMLElement.prototype.scrollIntoView = vi.fn();

  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ScrollManager />
      <Routes>
        <Route
          path="/"
          element={
            <div>
              <NavButton to="/about" label="Go to About" />
              <NavButton to="/#how-it-works" label="How it works" />
              <div id="how-it-works">Section</div>
            </div>
          }
        />
        <Route
          path="/results"
          element={
            <div>
              <NavButton to="/results?compare=1" label="Add compare" />
            </div>
          }
        />
        <Route path="/about" element={<div>About</div>} />
      </Routes>
    </MemoryRouter>,
  );

  return { scrollTo };
}

describe("ScrollManager", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("scrolls to the top when navigating to a new page", async () => {
    const user = userEvent.setup();
    const { scrollTo } = setup("/");

    await user.click(screen.getByRole("button", { name: "Go to About" }));

    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("does not scroll to the top when only the query string changes", async () => {
    const user = userEvent.setup();
    const { scrollTo } = setup("/results");

    await user.click(screen.getByRole("button", { name: "Add compare" }));

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("scrolls to the hash section when navigating to a hash", async () => {
    const user = userEvent.setup();
    setup("/");
    const scrollIntoView = vi.fn();
    document.getElementById("how-it-works")!.scrollIntoView = scrollIntoView;

    await user.click(screen.getByRole("button", { name: "How it works" }));

    expect(scrollIntoView).toHaveBeenCalled();
  });

  it("scrolls to the hash section every time it is selected", async () => {
    const user = userEvent.setup();
    setup("/");
    const scrollIntoView = vi.fn();
    document.getElementById("how-it-works")!.scrollIntoView = scrollIntoView;

    await user.click(screen.getByRole("button", { name: "How it works" }));
    await user.click(screen.getByRole("button", { name: "How it works" }));

    expect(scrollIntoView).toHaveBeenCalledTimes(2);
  });
});
