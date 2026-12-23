import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import App from "./App";

beforeEach(() => window.history.pushState({}, "", "/app/"));

it("shows the Compare Cares heading", () => {
  render(<App />);

  expect(
    screen.getByRole("heading", { name: "Compare Cares" }),
  ).toBeInTheDocument();
});
