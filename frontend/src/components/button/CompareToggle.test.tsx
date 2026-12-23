import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CompareToggle } from "./CompareToggle";

describe("CompareToggle", () => {
  it("shows the add prompt and is not pressed when unselected", () => {
    render(
      <CompareToggle
        facilityName="Lotus Home"
        isSelected={false}
        isFull={false}
        onToggle={vi.fn()}
      />,
    );
    const button = screen.getByRole("button", { name: "+ Compare Lotus Home" });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("shows the added confirmation and is pressed when selected", () => {
    render(
      <CompareToggle
        facilityName="Lotus Home"
        isSelected={true}
        isFull={false}
        onToggle={vi.fn()}
      />,
    );
    const button = screen.getByRole("button", {
      name: "✓ Added to compare Lotus Home",
    });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("is disabled with an explanation when 3 other homes are picked", () => {
    render(
      <CompareToggle
        facilityName="Sunrise Home"
        isSelected={false}
        isFull={true}
        onToggle={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "+ Compare Sunrise Home" }),
    ).toBeDisabled();
    expect(
      screen.getByText("You can compare up to 3 homes"),
    ).toBeInTheDocument();
  });

  it("remains enabled so a selected home can be removed even when 3 are picked", () => {
    render(
      <CompareToggle
        facilityName="Lotus Home"
        isSelected={true}
        isFull={true}
        onToggle={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "✓ Added to compare Lotus Home" }),
    ).not.toBeDisabled();
  });

  it("calls onToggle when clicked", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <CompareToggle
        facilityName="Lotus Home"
        isSelected={false}
        isFull={false}
        onToggle={onToggle}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "+ Compare Lotus Home" }),
    );
    expect(onToggle).toHaveBeenCalledOnce();
  });
});
