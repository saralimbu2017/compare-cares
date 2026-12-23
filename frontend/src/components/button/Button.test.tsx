import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { LinkButton } from "./LinkButton";

describe("Button", () => {
  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("calls onClick when Enter is pressed", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await user.tab(); // let userEvent track focus so keyboard events land correctly
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("calls onClick when Space is pressed", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await user.tab();
    await user.keyboard("[Space]");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("ignores Space released on it when the press started elsewhere", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    fireEvent.keyUp(screen.getByRole("button", { name: "Save" }), {
      key: " ",
      code: "Space",
    });
    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not call onClick when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Save
      </Button>,
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not submit a form by default", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Go</Button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits a form when type is submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Go</Button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe("LinkButton", () => {
  beforeEach(() => window.history.pushState({}, "", "/app/"));

  it("includes the router basename in the link href when using 'to'", () => {
    render(
      <BrowserRouter basename="/app">
        <LinkButton to="/results">View results</LinkButton>
      </BrowserRouter>,
    );
    expect(screen.getByRole("link", { name: "View results" })).toHaveAttribute(
      "href",
      "/app/results",
    );
  });

  it("uses href as given without modification", () => {
    render(
      <BrowserRouter basename="/app">
        <LinkButton href="/about">About</LinkButton>
      </BrowserRouter>,
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
  });
});

describe("IconButton", () => {
  it("is found by its label as the accessible name", () => {
    render(
      <IconButton label="Close">
        <span aria-hidden="true">×</span>
      </IconButton>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <IconButton label="Close menu" onClick={onClick}>
        <span aria-hidden="true">×</span>
      </IconButton>,
    );
    await user.click(screen.getByRole("button", { name: "Close menu" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
