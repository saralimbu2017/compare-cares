import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as apiClient from "../../api/client";
import { server } from "../../mocks/server";
import { SuburbCombobox } from "./SuburbCombobox";

function renderCombobox(onSelect = vi.fn()) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return {
    onSelect,
    ...render(
      <QueryClientProvider client={client}>
        <SuburbCombobox onSelect={onSelect} />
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
    expect(screen.getByRole("combobox", { name: "Suburb" })).toBeInTheDocument();
  });

  it("does not show options when input is fewer than 2 characters", async () => {
    renderCombobox();
    await user.type(screen.getByRole("combobox"), "N");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("shows suburbs after typing at least 2 characters", async () => {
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
    let resolveSearch!: () => void;
    vi.spyOn(apiClient, "searchSuburbs").mockReturnValue(
      new Promise<string[]>((resolve) => {
        resolveSearch = () => resolve([]);
      }),
    );
    renderCombobox();
    await user.type(screen.getByRole("combobox"), "No");
    expect(screen.getByRole("status")).toBeInTheDocument();
    resolveSearch();
  });

  it("shows an error message when the fetch fails", async () => {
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
      expect(screen.getByRole("alert")).toBeInTheDocument(),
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
});
