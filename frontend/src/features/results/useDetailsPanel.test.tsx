import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RouterProvider, createMemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { useDetailsPanel } from "./useDetailsPanel";

function PanelHarness() {
  const { facilityId, open, close } = useDetailsPanel();
  return (
    <>
      <div data-testid="id">{facilityId ?? "none"}</div>
      <button onClick={() => open(42)}>Open</button>
      <button onClick={close}>Close</button>
    </>
  );
}

describe("useDetailsPanel", () => {
  it("open sets the facility id in the URL", async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [{ path: "/results", element: <PanelHarness /> }],
      { initialEntries: ["/results"] },
    );
    render(<RouterProvider router={router} />);

    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByTestId("id")).toHaveTextContent("42");
  });

  it("close navigates back when the panel was opened from the list", async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [{ path: "/results", element: <PanelHarness /> }],
      { initialEntries: ["/results"] },
    );
    render(<RouterProvider router={router} />);

    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByTestId("id")).toHaveTextContent("42");

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("id")).toHaveTextContent("none");
  });

  it("close stays on results when the panel was opened from a shared link", async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        { path: "/", element: <div>home page</div> },
        { path: "/results", element: <PanelHarness /> },
      ],
      { initialEntries: ["/", "/results?facility=42"], initialIndex: 1 },
    );
    render(<RouterProvider router={router} />);
    expect(screen.getByTestId("id")).toHaveTextContent("42");

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("id")).toHaveTextContent("none");
    expect(screen.queryByText("home page")).not.toBeInTheDocument();
  });
});
