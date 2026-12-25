import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import {
  MemoryRouter,
  RouterProvider,
  createMemoryRouter,
  useSearchParams,
} from "react-router";
import { describe, expect, it } from "vitest";
import { parseCompareIds, useCompareSelection } from "./useCompareSelection";

// ---- parseCompareIds ----

describe("parseCompareIds", () => {
  it("parses valid ids and drops non-numeric parts and duplicates", () => {
    expect(parseCompareIds("3,abc,3,,4")).toEqual([3, 4]);
  });

  it("returns an empty array for null", () => {
    expect(parseCompareIds(null)).toEqual([]);
  });
});

// ---- useCompareSelection ----

function memoryWrapper(search = "") {
  return function ({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={[`/results${search}`]}>
        {children}
      </MemoryRouter>
    );
  };
}

describe("useCompareSelection", () => {
  it("ignores ids that are not in this page's facility list", () => {
    const { result } = renderHook(() => useCompareSelection([1, 2]), {
      wrapper: memoryWrapper("?compare=3,4"),
    });
    expect(result.current.ids).toEqual([]);
  });

  it("caps ids at 3 even when the URL has more", () => {
    const { result } = renderHook(
      () => useCompareSelection([1, 2, 3, 4, 5]),
      { wrapper: memoryWrapper("?compare=1,2,3,4") },
    );
    expect(result.current.ids).toEqual([1, 2, 3]);
  });

  it("toggle adds an unselected home", async () => {
    const { result } = renderHook(() => useCompareSelection([1, 2, 3]), {
      wrapper: memoryWrapper(),
    });
    await act(async () => {
      result.current.toggle(2);
    });
    expect(result.current.ids).toContain(2);
  });

  it("toggle removes a home that is already selected", async () => {
    const { result } = renderHook(() => useCompareSelection([1, 2, 3]), {
      wrapper: memoryWrapper("?compare=1,2"),
    });
    await act(async () => {
      result.current.toggle(1);
    });
    expect(result.current.ids).not.toContain(1);
  });

  it("isFull when 3 homes are selected", () => {
    const { result } = renderHook(
      () => useCompareSelection([1, 2, 3, 4]),
      { wrapper: memoryWrapper("?compare=1,2,3") },
    );
    expect(result.current.isFull).toBe(true);
  });

  it("toggle is a no-op when compare is full and the home is not selected", async () => {
    const { result } = renderHook(
      () => useCompareSelection([1, 2, 3, 4]),
      { wrapper: memoryWrapper("?compare=1,2,3") },
    );
    await act(async () => {
      result.current.toggle(4);
    });
    expect(result.current.ids).not.toContain(4);
    expect(result.current.ids).toHaveLength(3);
  });
});

// ---- Back reconciliation ----

function CompareHarness({ facilityIds }: { facilityIds: number[] }) {
  const { ids, toggle } = useCompareSelection(facilityIds);
  const [params, setParams] = useSearchParams();

  function openPanel() {
    setParams(
      (current) => {
        current.set("facility", "5");
        return current;
      },
      { state: { openedFromResults: true } },
    );
  }

  function closeSharedPanel() {
    setParams(
      (current) => {
        current.delete("facility");
        return current;
      },
      { replace: true },
    );
  }

  return (
    <>
      <div data-testid="ids">{ids.join(",")}</div>
      <div data-testid="panel">
        {params.has("facility") ? "open" : "closed"}
      </div>
      <button onClick={() => toggle(3)}>Toggle 3</button>
      <button onClick={openPanel}>Open panel</button>
      <button onClick={closeSharedPanel}>Close shared panel</button>
    </>
  );
}

describe("useCompareSelection Back reconciliation", () => {
  it("restores a pick made inside the panel when navigate(-1) closes it", async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        {
          path: "/results",
          element: <CompareHarness facilityIds={[1, 2, 3, 4, 5]} />,
        },
      ],
      { initialEntries: ["/results"] },
    );
    render(<RouterProvider router={router} />);

    await user.click(screen.getByRole("button", { name: "Open panel" }));
    expect(screen.getByTestId("panel")).toHaveTextContent("open");

    await user.click(screen.getByRole("button", { name: "Toggle 3" }));
    expect(screen.getByTestId("ids")).toHaveTextContent("3");

    await act(async () => {
      void router.navigate(-1);
    });

    expect(screen.getByTestId("panel")).toHaveTextContent("closed");
    expect(screen.getByTestId("ids")).toHaveTextContent("3");
  });

  it("keeps a pick when a shared-link panel is closed via setParams replace", async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        {
          path: "/results",
          element: <CompareHarness facilityIds={[1, 2, 3, 4, 5]} />,
        },
      ],
      { initialEntries: ["/results?facility=5"] },
    );
    render(<RouterProvider router={router} />);
    expect(screen.getByTestId("panel")).toHaveTextContent("open");

    await user.click(screen.getByRole("button", { name: "Toggle 3" }));
    expect(screen.getByTestId("ids")).toHaveTextContent("3");

    await user.click(
      screen.getByRole("button", { name: "Close shared panel" }),
    );
    expect(screen.getByTestId("panel")).toHaveTextContent("closed");
    expect(screen.getByTestId("ids")).toHaveTextContent("3");
  });
});
