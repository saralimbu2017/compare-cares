import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./SiteFooter";

describe("SiteFooter", () => {
  it("shows the current year", () => {
    render(<SiteFooter />);

    expect(
      screen.getByText(new RegExp(String(new Date().getFullYear()))),
    ).toBeInTheDocument();
  });

  it("shows About as text, not a link", () => {
    render(<SiteFooter />);

    expect(screen.getByText("About")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /about/i }),
    ).not.toBeInTheDocument();
  });

  it("shows Contact as text, not a link", () => {
    render(<SiteFooter />);

    expect(screen.getByText("Contact")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /contact/i }),
    ).not.toBeInTheDocument();
  });
});
