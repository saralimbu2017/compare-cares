import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CompareBars } from "./CompareBars";

const twoHomes = [
  { id: 1, name: "Lotus Retirement Home", value: 8, label: "8/10" },
  { id: 2, name: "Roses Resthome", value: 6, label: "6/10" },
];

const threeHomes = [
  ...twoHomes,
  { id: 3, name: "Sunrise Lodge", value: 3, label: "3/10" },
];

describe("CompareBars", () => {
  it("shows the section title and scale label", () => {
    render(
      <CompareBars
        title="Rating"
        scaleLabel="Scale 0–10"
        max={10}
        items={twoHomes}
      />,
    );
    expect(screen.getByText("Rating")).toBeInTheDocument();
    expect(screen.getByText("Scale 0–10")).toBeInTheDocument();
  });

  it("shows every facility name and label as text", () => {
    render(
      <CompareBars
        title="Rating"
        scaleLabel="Scale 0–10"
        max={10}
        items={twoHomes}
      />,
    );
    expect(screen.getByText("Lotus Retirement Home")).toBeInTheDocument();
    expect(screen.getByText("8/10")).toBeInTheDocument();
    expect(screen.getByText("Roses Resthome")).toBeInTheDocument();
    expect(screen.getByText("6/10")).toBeInTheDocument();
  });

  it("shows all three facilities when given three items", () => {
    render(
      <CompareBars
        title="Rating"
        scaleLabel="Scale 0–10"
        max={10}
        items={threeHomes}
      />,
    );
    expect(screen.getByText("Sunrise Lodge")).toBeInTheDocument();
    expect(screen.getByText("3/10")).toBeInTheDocument();
  });

  it("shows a zero-value item with its label", () => {
    const items = [{ id: 1, name: "Zero Home", value: 0, label: "0/10" }];
    render(
      <CompareBars
        title="Rating"
        scaleLabel="Scale 0–10"
        max={10}
        items={items}
      />,
    );
    expect(screen.getByText("Zero Home")).toBeInTheDocument();
    expect(screen.getByText("0/10")).toBeInTheDocument();
  });

  it("shows a value-above-max item with its label", () => {
    const items = [{ id: 1, name: "High Home", value: 15, label: "15/10" }];
    render(
      <CompareBars
        title="Rating"
        scaleLabel="Scale 0–10"
        max={10}
        items={items}
      />,
    );
    expect(screen.getByText("High Home")).toBeInTheDocument();
    expect(screen.getByText("15/10")).toBeInTheDocument();
  });

  it("shows cost labels formatted as money", () => {
    const items = [
      {
        id: 1,
        name: "Lotus Retirement Home",
        value: 48_450_000,
        label: "$484,500",
      },
      { id: 2, name: "Roses Resthome", value: 55_000_000, label: "$550,000" },
    ];
    render(
      <CompareBars
        title="Cost"
        scaleLabel="Scale $0–$600,000"
        max={60_000_000}
        items={items}
      />,
    );
    expect(screen.getByText("$484,500")).toBeInTheDocument();
    expect(screen.getByText("$550,000")).toBeInTheDocument();
  });
});
