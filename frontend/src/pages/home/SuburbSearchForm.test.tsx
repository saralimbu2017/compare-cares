import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { MemoryRouter, useLocation } from "react-router";
import { describe, expect, it } from "vitest";
import { SuburbSearchForm } from "./SuburbSearchForm";

let testLocation = { pathname: "/", search: "" };

function LocationCapture() {
  const loc = useLocation();
  useEffect(() => {
    testLocation = { pathname: loc.pathname, search: loc.search };
  });
  return null;
}

function setup() {
  testLocation = { pathname: "/", search: "" };
  render(
    <MemoryRouter initialEntries={["/"]}>
      <SuburbSearchForm />
      <LocationCapture />
    </MemoryRouter>,
  );
}

describe("SuburbSearchForm", () => {
  it("offers 'Choose a suburb' and then each suburb with nothing chosen", () => {
    setup();

    const select = screen.getByRole("combobox", { name: "Suburb" });
    expect(select).toHaveDisplayValue("Choose a suburb");

    const options = within(select).getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent("Choose a suburb");
    expect(options[0]).toBeDisabled();
    expect(options[1]).toHaveTextContent("North Melbourne");
    expect(options[2]).toHaveTextContent("South Melbourne");
  });

  it("navigates to the right address when a suburb is chosen and the form is submitted", async () => {
    const user = userEvent.setup();
    setup();

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Suburb" }),
      "North Melbourne",
    );
    await user.click(screen.getByRole("button", { name: /search homes/i }));

    expect(testLocation.pathname).toBe("/results");
    expect(testLocation.search).toBe("?suburb=North+Melbourne");
  });

  it("shows the error, focuses the dropdown and stays on the page when nothing is chosen", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /search homes/i }));

    expect(screen.getByText("Choose a suburb to search")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Suburb" })).toHaveFocus();
    expect(testLocation.pathname).toBe("/");
  });

  it("links the error to the dropdown with aria-invalid and aria-describedby", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /search homes/i }));

    const select = screen.getByRole("combobox", { name: "Suburb" });
    expect(select).toHaveAttribute("aria-invalid", "true");
    const describedBy = select.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)).toHaveTextContent(
      "Choose a suburb to search",
    );
  });

  it("clears the error when a suburb is chosen", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /search homes/i }));
    expect(screen.getByText("Choose a suburb to search")).toBeInTheDocument();

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Suburb" }),
      "South Melbourne",
    );

    expect(
      screen.queryByText("Choose a suburb to search"),
    ).not.toBeInTheDocument();
  });
});
