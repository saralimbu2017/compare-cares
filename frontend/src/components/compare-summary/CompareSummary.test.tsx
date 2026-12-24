import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Facility } from "../../api/client";
import { CompareSummary } from "./CompareSummary";

const lotus: Facility = {
  id: 1,
  name: "Lotus Retirement Home",
  suburb: "North Melbourne",
  street_address: null,
  image_url: null,
  rating: 9,
  cost_cents: 48_450_000,
  currency: "AUD",
  services: ["Food", "Gym", "Library"],
};

const roses: Facility = {
  id: 2,
  name: "Roses Resthome",
  suburb: "North Melbourne",
  street_address: null,
  image_url: null,
  rating: 6,
  cost_cents: 55_000_000,
  currency: "AUD",
  services: ["Food", "Gym"],
};

const sunrise: Facility = {
  id: 3,
  name: "Sunrise Lodge",
  suburb: "North Melbourne",
  street_address: null,
  image_url: null,
  rating: 7,
  cost_cents: 42_000_000,
  currency: "AUD",
  services: ["Food"],
};

describe("CompareSummary", () => {
  it("shows a prompt when fewer than 2 homes are selected (0 homes)", () => {
    render(<CompareSummary facilities={[]} />);
    expect(screen.getByText(/choose/i)).toBeInTheDocument();
  });

  it("shows a prompt when fewer than 2 homes are selected (1 home)", () => {
    render(<CompareSummary facilities={[lotus]} />);
    expect(screen.getByText(/choose/i)).toBeInTheDocument();
  });

  it("shows the highest-rated home for 2 facilities", () => {
    render(<CompareSummary facilities={[lotus, roses]} />);
    expect(screen.getByText(/highest rated/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Lotus Retirement Home.*9\/10/),
    ).toBeInTheDocument();
  });

  it("shows the lowest-cost home for 2 facilities", () => {
    render(<CompareSummary facilities={[lotus, roses]} />);
    expect(screen.getByText(/lowest cost/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Lotus Retirement Home.*\$484,500/),
    ).toBeInTheDocument();
  });

  it("shows the most-services home for 2 facilities", () => {
    render(<CompareSummary facilities={[lotus, roses]} />);
    expect(screen.getByText(/most services/i)).toBeInTheDocument();
    expect(screen.getByText(/Lotus Retirement Home.*3/)).toBeInTheDocument();
  });

  it("shows all three winner rows for 3 facilities", () => {
    render(<CompareSummary facilities={[lotus, roses, sunrise]} />);
    expect(screen.getByText(/highest rated/i)).toBeInTheDocument();
    expect(screen.getByText(/lowest cost/i)).toBeInTheDocument();
    expect(screen.getByText(/most services/i)).toBeInTheDocument();
  });

  it("lists all tied names joined with 'and' for the highest-rated winner", () => {
    const tied = { ...roses, rating: 9 };
    render(<CompareSummary facilities={[lotus, tied]} />);
    expect(
      screen.getByText(/Lotus Retirement Home and Roses Resthome.*9\/10/),
    ).toBeInTheDocument();
  });

  it("joins three tied names as 'A, B and C' not 'A and B and C'", () => {
    const all9 = [
      { ...lotus, rating: 9 },
      { ...roses, rating: 9 },
      { ...sunrise, rating: 9 },
    ];
    render(<CompareSummary facilities={all9} />);
    expect(
      screen.getByText(
        /Lotus Retirement Home, Roses Resthome and Sunrise Lodge.*9\/10/,
      ),
    ).toBeInTheDocument();
  });

  it("renders a CompareBars section for rating", () => {
    render(<CompareSummary facilities={[lotus, roses]} />);
    expect(screen.getByText("Rating")).toBeInTheDocument();
  });

  it("renders a CompareBars section for cost", () => {
    render(<CompareSummary facilities={[lotus, roses]} />);
    expect(screen.getByText("Cost")).toBeInTheDocument();
  });

  it("renders a CompareBars section for services", () => {
    render(<CompareSummary facilities={[lotus, roses]} />);
    expect(screen.getByText("Services offered")).toBeInTheDocument();
  });

  it("shows the cost scale rounded up to the next $100,000", () => {
    render(<CompareSummary facilities={[lotus, roses]} />);
    expect(screen.getByText(/Scale \$0–\$600,000/)).toBeInTheDocument();
  });
});
