import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ResultsTabs } from "./ResultsTabs";

const defaults = {
  facilityCount: 4,
  compareCount: 0,
  selectedTab: "facilities" as const,
  onTabChange: vi.fn(),
  facilitiesPanel: <div>Facilities panel</div>,
  comparePanel: <div>Compare panel</div>,
};

describe("ResultsTabs", () => {
  it("shows the facility count in the Facilities tab label", () => {
    render(<ResultsTabs {...defaults} facilityCount={7} />);
    expect(
      screen.getByRole("tab", { name: /facilities \(7\)/i }),
    ).toBeInTheDocument();
  });

  it("shows compare count and max in the Compare tab label", () => {
    render(<ResultsTabs {...defaults} compareCount={2} />);
    expect(
      screen.getByRole("tab", { name: /compare \(2\/3\)/i }),
    ).toBeInTheDocument();
  });

  it("shows the facilities panel when the facilities tab is selected", () => {
    render(<ResultsTabs {...defaults} selectedTab="facilities" />);
    expect(screen.getByText("Facilities panel")).toBeInTheDocument();
  });

  it("shows the compare panel when the compare tab is selected", () => {
    render(<ResultsTabs {...defaults} selectedTab="compare" />);
    expect(screen.getByText("Compare panel")).toBeInTheDocument();
  });

  it("calls onTabChange with 'compare' when the Compare tab is clicked", async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    render(<ResultsTabs {...defaults} onTabChange={onTabChange} />);
    await user.click(screen.getByRole("tab", { name: /compare/i }));
    expect(onTabChange).toHaveBeenCalledWith("compare");
  });

  it("calls onTabChange with 'facilities' when the Facilities tab is clicked", async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    render(
      <ResultsTabs
        {...defaults}
        selectedTab="compare"
        onTabChange={onTabChange}
      />,
    );
    await user.click(screen.getByRole("tab", { name: /facilities/i }));
    expect(onTabChange).toHaveBeenCalledWith("facilities");
  });

  it("calls onTabChange via the right arrow key", async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    render(
      <ResultsTabs
        {...defaults}
        selectedTab="facilities"
        onTabChange={onTabChange}
      />,
    );
    await user.click(screen.getByRole("tab", { name: /facilities/i }));
    await user.keyboard("{ArrowRight}");
    expect(onTabChange).toHaveBeenCalledWith("compare");
  });

  it("shows the prompt to add homes when 0 are in compare", () => {
    render(<ResultsTabs {...defaults} compareCount={0} />);
    expect(screen.getByRole("status")).toHaveTextContent(
      /tap.*compare.*on up to 3 homes/i,
    );
  });

  it("shows '1 home added' message when 1 is in compare", () => {
    render(<ResultsTabs {...defaults} compareCount={1} />);
    expect(screen.getByRole("status")).toHaveTextContent(/1 home added/i);
  });

  it("shows the 'open the compare tab' message with 2 homes on the facilities tab", () => {
    render(
      <ResultsTabs {...defaults} compareCount={2} selectedTab="facilities" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      /2 homes added.*compare tab/i,
    );
  });

  it("shows the 'open the compare tab' message with 3 homes on the facilities tab", () => {
    render(
      <ResultsTabs {...defaults} compareCount={3} selectedTab="facilities" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      /3 homes added.*compare tab/i,
    );
  });

  it("shows 'comparing N homes' when on the compare tab with 2 homes", () => {
    render(
      <ResultsTabs {...defaults} compareCount={2} selectedTab="compare" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/comparing 2 homes/i);
  });

  it("shows 'comparing 3 homes' on the compare tab with 3 homes", () => {
    render(
      <ResultsTabs {...defaults} compareCount={3} selectedTab="compare" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/comparing 3 homes/i);
  });

  it("renders the optional header above the tabs", () => {
    render(
      <ResultsTabs {...defaults} header={<div>Suburb header</div>} />,
    );
    expect(screen.getByText("Suburb header")).toBeInTheDocument();
  });
});
