import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import App from "./App";

beforeEach(() => window.history.pushState({}, "", "/app/"));

it("renders the home page at /", () => {
  render(<App />);

  expect(
    screen.getByRole("heading", {
      name: /find the right aged care home/i,
      level: 1,
    }),
  ).toBeInTheDocument();
});
