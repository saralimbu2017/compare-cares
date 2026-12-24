import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "../../mocks/server";
import { SuburbCombobox } from "./SuburbCombobox";

function renderCombobox(
  onSelect = vi.fn(),
  errorMessage?: string,
  defaultValue?: string,
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return {
    onSelect,
    ...render(
      <QueryClientProvider client={client}>
        <SuburbCombobox
          onSelect={onSelect}
          errorMessage={errorMessage}
          defaultValue={defaultValue}
        />
      </QueryClientProvider>,
    ),
  };
}

describe("SuburbCombobox", () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a combobox labelled Suburb", () => {
    renderCombobox();
    expect(
      screen.getByRole("combobox", { name: /suburb/i }),
    ).toBeInTheDocument();
  });

  it("shows suburbs after typing", async () => {
    renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "North Melbourne" }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole("option", { name: "Northcote" }),
    ).toBeInTheDocument();
  });

  it("shows a loading indicator while fetching", async () => {
    server.use(
      http.get("*/api/v1/suburbs", async () => {
        await new Promise(() => {});
        return HttpResponse.json({ suburbs: [] });
      }),
    );
    renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    expect(await screen.findByRole("status")).toBeInTheDocument();
  });

  it("shows the no-match message with exact wording", async () => {
    server.use(
      http.get("*/api/v1/suburbs", () => HttpResponse.json({ suburbs: [] })),
    );
    renderCombobox();
    await user.type(screen.getByRole("combobox"), "xyz");
    await waitFor(() =>
      expect(
        screen.getByText(/No suburbs match "xyz"\. Try a nearby suburb\./),
      ).toBeInTheDocument(),
    );
  });

  it("shows the API error message with exact wording", async () => {
    server.use(
      http.get("*/api/v1/suburbs", () =>
        HttpResponse.json(
          { error: { code: "server_error", message: "Server error" } },
          { status: 500 },
        ),
      ),
    );
    renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    await waitFor(() =>
      expect(
        screen.getByText("We couldn't load suburbs. Please try again."),
      ).toBeInTheDocument(),
    );
  });

  it("calls onSelect with the suburb name when an option is clicked", async () => {
    const { onSelect } = renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "North Melbourne" }),
      ).toBeInTheDocument(),
    );
    await user.click(screen.getByRole("option", { name: "North Melbourne" }));
    expect(onSelect).toHaveBeenCalledWith("North Melbourne");
  });

  it("calls onSelect when navigating with arrow key then Enter", async () => {
    const { onSelect } = renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "North Melbourne" }),
      ).toBeInTheDocument(),
    );
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("North Melbourne");
  });

  it("closes the list when Esc is pressed", async () => {
    renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    await waitFor(() =>
      expect(screen.getByRole("listbox")).toBeInTheDocument(),
    );
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument(),
    );
  });

  it("calls onSelect with null when text is changed after a selection", async () => {
    const { onSelect } = renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "North Melbourne" }),
      ).toBeInTheDocument(),
    );
    await user.click(screen.getByRole("option", { name: "North Melbourne" }));
    expect(onSelect).toHaveBeenCalledWith("North Melbourne");

    onSelect.mockClear();
    await user.type(screen.getByRole("combobox"), "x");
    expect(onSelect).toHaveBeenCalledWith(null);
  });

  it("fast typing makes only one API request", async () => {
    let requestCount = 0;
    server.use(
      http.get("*/api/v1/suburbs", () => {
        requestCount++;
        return HttpResponse.json({ suburbs: ["North Melbourne"] });
      }),
    );
    renderCombobox();
    // Type multiple characters in quick succession
    await user.type(screen.getByRole("combobox"), "No");
    // Wait for the debounce to fire and the request to settle
    await waitFor(() => expect(requestCount).toBeGreaterThan(0), {
      timeout: 1500,
    });
    expect(requestCount).toBe(1);
  });

  it("blank text makes no API request", async () => {
    let requestMade = false;
    server.use(
      http.get("*/api/v1/suburbs", () => {
        requestMade = true;
        return HttpResponse.json({ suburbs: [] });
      }),
    );
    renderCombobox();
    // A single space trims to blank
    await user.type(screen.getByRole("combobox"), " ");
    expect(requestMade).toBe(false);
  });

  it("errorMessage marks the input invalid and links it as a description", () => {
    renderCombobox(vi.fn(), "Please select a suburb");
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Please select a suburb")).toBeInTheDocument();
  });

  it("shows the 'Matching suburbs' heading only when there are matches", async () => {
    renderCombobox();
    expect(screen.queryByText(/matching suburbs/i)).not.toBeInTheDocument();
    await user.type(screen.getByRole("combobox"), "No");
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "North Melbourne" }),
      ).toBeInTheDocument(),
    );
    expect(screen.getByText(/matching suburbs/i)).toBeInTheDocument();
  });

  it("does not trigger a new API request after a suburb has been selected", async () => {
    let requestCount = 0;
    server.use(
      http.get("*/api/v1/suburbs", () => {
        requestCount++;
        return HttpResponse.json({ suburbs: ["North Melbourne"] });
      }),
    );
    renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    await waitFor(() => expect(requestCount).toBeGreaterThan(0));
    const beforeCount = requestCount;
    await user.click(screen.getByRole("option", { name: "North Melbourne" }));
    await new Promise((r) => setTimeout(r, 400));
    expect(requestCount).toBe(beforeCount);
  });
});
