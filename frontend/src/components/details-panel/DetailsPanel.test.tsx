import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { Facility } from "../../api/client";
import { lotus } from "../../mocks/handlers";
import { DetailsPanel } from "./DetailsPanel";

type Props = Parameters<typeof DetailsPanel>[0];

const areaAverage = { rating: 5, costCents: 50_000_000 };

function makeProps(overrides?: Partial<Props>): Props {
  return {
    facility: lotus,
    areaAverage,
    isSelected: false,
    isCompareFull: false,
    onToggleCompare: vi.fn(),
    onClose: vi.fn(),
    ...overrides,
  };
}

describe("DetailsPanel", () => {
  it("shows nothing when facility is null", () => {
    render(<DetailsPanel {...makeProps({ facility: null })} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows a dialog named after the facility when open", () => {
    render(<DetailsPanel {...makeProps()} />);
    expect(
      screen.getByRole("dialog", { name: lotus.name }),
    ).toBeInTheDocument();
  });

  it("calls onClose when the close button is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<DetailsPanel {...makeProps({ onClose })} />);
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("calls onClose when the 'Close details' icon button is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<DetailsPanel {...makeProps({ onClose })} />);
    await user.click(screen.getByRole("button", { name: "Close details" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("calls onClose when Escape is pressed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<DetailsPanel {...makeProps({ onClose })} />);
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("calls onClose when the overlay backdrop is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<DetailsPanel {...makeProps({ onClose })} />);
    const overlay = document.querySelector(".react-aria-ModalOverlay");
    expect(overlay).not.toBeNull();
    await user.click(overlay as HTMLElement);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("moves focus inside the dialog when it opens", () => {
    render(<DetailsPanel {...makeProps()} />);
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("returns focus to the trigger button when the panel is closed", async () => {
    const user = userEvent.setup();

    function Wrapper() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>View details</button>
          <DetailsPanel
            {...makeProps({
              facility: open ? lotus : null,
              onClose: () => setOpen(false),
            })}
          />
        </>
      );
    }

    render(<Wrapper />);
    await user.click(screen.getByRole("button", { name: "View details" }));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "View details" })).toHaveFocus();
  });

  it("shows all services without truncation", () => {
    const manyServices: Facility = {
      ...lotus,
      services: ["Dining", "Gym", "Podiatry", "Physio", "Dementia care"],
    };
    render(<DetailsPanel {...makeProps({ facility: manyServices })} />);
    for (const service of manyServices.services) {
      expect(screen.getByText(service)).toBeInTheDocument();
    }
  });

  it("displays services under a heading", () => {
    render(<DetailsPanel {...makeProps()} />);
    expect(
      screen.getByRole("heading", { name: /services/i }),
    ).toBeInTheDocument();
  });

  it("groups services under Care, Living, Lifestyle, or Other headings", () => {
    const facility = {
      ...lotus,
      services: ["Podiatry", "Food", "Gym", "Acupuncture"],
    };
    render(<DetailsPanel {...makeProps({ facility })} />);
    expect(screen.getByText("Care")).toBeInTheDocument();
    expect(screen.getByText("Living")).toBeInTheDocument();
    expect(screen.getByText("Lifestyle")).toBeInTheDocument();
    expect(screen.getByText("Other")).toBeInTheDocument();
  });

  it("shows the services count in a third summary tile", () => {
    render(<DetailsPanel {...makeProps()} />);
    // "Services" appears as both tile label and section heading
    expect(screen.getAllByText("Services").length).toBeGreaterThan(0);
    // The count appears as a bare number (lotus.rating shows as "2/10", so "2" alone is unique)
    expect(screen.getByText(String(lotus.services.length))).toBeInTheDocument();
  });

  it("shows a 'How it compares in {suburb}' section heading", () => {
    render(<DetailsPanel {...makeProps()} />);
    expect(
      screen.getByRole("heading", {
        name: new RegExp(`how it compares in ${lotus.suburb}`, "i"),
      }),
    ).toBeInTheDocument();
  });

  it("shows 'above the North Melbourne average' when cost exceeds the area average", () => {
    render(
      <DetailsPanel
        {...makeProps({
          facility: { ...lotus, cost_cents: 60_000_000 },
          areaAverage: { rating: 5, costCents: 50_000_000 },
        })}
      />,
    );
    expect(
      screen.getByText(/above the North Melbourne average/i),
    ).toBeInTheDocument();
  });

  it("shows 'below the North Melbourne average' when cost is less than the area average", () => {
    render(
      <DetailsPanel
        {...makeProps({
          facility: { ...lotus, cost_cents: 30_000_000 },
          // rating=1 makes lotus.rating(2) > average, so only the cost line reads "below"
          areaAverage: { rating: 1, costCents: 50_000_000 },
        })}
      />,
    );
    expect(
      screen.getByText(/below the North Melbourne average/i),
    ).toBeInTheDocument();
  });

  it("shows 'same as the North Melbourne average' when cost equals the area average", () => {
    render(
      <DetailsPanel
        {...makeProps({
          facility: { ...lotus, cost_cents: 50_000_000 },
          areaAverage: { rating: 5, costCents: 50_000_000 },
        })}
      />,
    );
    expect(
      screen.getByText(/same as the North Melbourne average/i),
    ).toBeInTheDocument();
  });
});
