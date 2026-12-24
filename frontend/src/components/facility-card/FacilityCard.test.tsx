import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Facility } from "../../api/client";
import { FacilityCard } from "./FacilityCard";

const base: Facility = {
  id: 1,
  name: "Lotus Retirement Home",
  suburb: "North Melbourne",
  street_address: "14 Elm Street",
  image_url: "https://example.com/photo.jpg",
  rating: 9,
  cost_cents: 48_450_000,
  currency: "AUD",
  services: [
    "Physio Therapy",
    "Food",
    "Gym",
    "Movie Theatre",
    "Swimming Pool",
    "Outings",
    "Library",
  ],
};

const defaults = {
  isSelected: false,
  isCompareFull: false,
  onToggleCompare: vi.fn(),
  onViewDetails: vi.fn(),
};

describe("FacilityCard", () => {
  it("the article is found by the facility's name", () => {
    render(<FacilityCard facility={base} {...defaults} />);
    expect(
      screen.getByRole("article", { name: "Lotus Retirement Home" }),
    ).toBeInTheDocument();
  });

  it("shows the full address when street_address is provided", () => {
    render(<FacilityCard facility={base} {...defaults} />);
    expect(
      screen.getAllByText("14 Elm Street, North Melbourne"),
    ).not.toHaveLength(0);
  });

  it("shows only the suburb when street_address is null", () => {
    const facility = { ...base, street_address: null };
    render(<FacilityCard facility={facility} {...defaults} />);
    expect(screen.queryByText(/14 Elm Street/)).not.toBeInTheDocument();
    expect(screen.getAllByText("North Melbourne")).not.toHaveLength(0);
  });

  it("shows the rating as n/10", () => {
    render(<FacilityCard facility={base} {...defaults} />);
    expect(screen.getAllByText("9/10")).not.toHaveLength(0);
  });

  it("shows the formatted cost", () => {
    render(<FacilityCard facility={base} {...defaults} />);
    expect(screen.getAllByText("$484,500")).not.toHaveLength(0);
  });

  it("shows '+N more' when there are more than 3 services", () => {
    render(<FacilityCard facility={base} {...defaults} />);
    expect(screen.getByText("+4 more")).toBeInTheDocument();
  });

  it("does not show '+N more' when there are exactly 3 services", () => {
    const facility = { ...base, services: ["Food", "Gym", "Library"] };
    render(<FacilityCard facility={facility} {...defaults} />);
    expect(screen.queryByText(/\+\d+ more/)).not.toBeInTheDocument();
  });

  it("does not show '+N more' when there are fewer than 3 services", () => {
    const facility = { ...base, services: ["Food", "Gym"] };
    render(<FacilityCard facility={facility} {...defaults} />);
    expect(screen.queryByText(/\+\d+ more/)).not.toBeInTheDocument();
  });

  it("does not show service chips when there are no services", () => {
    const facility = { ...base, services: [] };
    render(<FacilityCard facility={facility} {...defaults} />);
    expect(screen.queryByText(/\+\d+ more/)).not.toBeInTheDocument();
    expect(screen.queryByText("Food")).not.toBeInTheDocument();
  });

  it("shows the no-photo placeholder when image_url is null", () => {
    const facility = { ...base, image_url: null };
    render(<FacilityCard facility={facility} {...defaults} />);
    expect(screen.getAllByText("No photo yet")).not.toHaveLength(0);
  });

  it("shows an image with 'Photo of <name>' as alt text when image_url is provided", () => {
    render(<FacilityCard facility={base} {...defaults} />);
    expect(
      screen.getAllByRole("img", { name: "Photo of Lotus Retirement Home" }),
    ).not.toHaveLength(0);
  });

  it("calls onToggleCompare when the compare button is clicked", async () => {
    const user = userEvent.setup();
    const onToggleCompare = vi.fn();
    render(
      <FacilityCard
        facility={base}
        {...defaults}
        onToggleCompare={onToggleCompare}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "+ Compare Lotus Retirement Home" }),
    );
    expect(onToggleCompare).toHaveBeenCalledOnce();
  });

  it("calls onViewDetails when the view details button is clicked", async () => {
    const user = userEvent.setup();
    const onViewDetails = vi.fn();
    render(
      <FacilityCard
        facility={base}
        {...defaults}
        onViewDetails={onViewDetails}
      />,
    );
    await user.click(screen.getByRole("button", { name: /view details/i }));
    expect(onViewDetails).toHaveBeenCalledOnce();
  });

  it("renders with a very long name without layout issues", () => {
    const facility = {
      ...base,
      name: "The Grandview Luxury Aged Care and Retirement Residence of North Melbourne",
    };
    render(<FacilityCard facility={facility} {...defaults} />);
    expect(
      screen.getByRole("article", {
        name: "The Grandview Luxury Aged Care and Retirement Residence of North Melbourne",
      }),
    ).toBeInTheDocument();
  });
});
