import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Facility } from "../../api/client";
import { ComparePanel } from "./ComparePanel";

function makeHome(id: number, name: string): Facility {
  return {
    id,
    name,
    suburb: "North Melbourne",
    street_address: null,
    image_url: null,
    rating: 7,
    cost_cents: 50_000_000,
    currency: "AUD",
    services: [],
  };
}

const autumn = makeHome(2, "Autumn Grove");
const riverside = makeHome(3, "Riverside Gardens");
const magnolia = makeHome(4, "Magnolia Court");

describe("ComparePanel", () => {
  it("shows the placeholder when no homes are picked", () => {
    render(<ComparePanel facilities={[]} onRemove={vi.fn()} />);
    expect(screen.getByText(/at least 2 homes/i)).toBeInTheDocument();
  });

  it("shows the picked home's name and a remove button", () => {
    render(<ComparePanel facilities={[autumn]} onRemove={vi.fn()} />);
    expect(screen.getByText("Autumn Grove")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /remove autumn grove/i }),
    ).toBeInTheDocument();
  });

  it("shows both homes and both remove buttons with 2 homes", () => {
    render(
      <ComparePanel facilities={[autumn, riverside]} onRemove={vi.fn()} />,
    );
    expect(
      screen.getByRole("button", { name: /remove autumn grove/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /remove riverside gardens/i }),
    ).toBeInTheDocument();
  });

  it("shows all three homes with 3 homes", () => {
    render(
      <ComparePanel
        facilities={[autumn, riverside, magnolia]}
        onRemove={vi.fn()}
      />,
    );
    expect(screen.getAllByRole("button", { name: /^remove /i })).toHaveLength(
      3,
    );
  });

  it("calls onRemove with the home's id when the remove button is clicked", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <ComparePanel facilities={[autumn, riverside]} onRemove={onRemove} />,
    );

    await user.click(
      screen.getByRole("button", { name: /remove autumn grove/i }),
    );
    expect(onRemove).toHaveBeenCalledWith(autumn.id);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
