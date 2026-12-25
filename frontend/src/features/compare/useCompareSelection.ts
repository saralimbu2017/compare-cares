import { useEffect, useRef } from "react";
import { useLocation, useNavigationType, useSearchParams } from "react-router";
import { MAX_COMPARE } from "./constants";

/** Turns "3,4" into [3, 4], ignoring repeats and anything that isn't an ID. */
export function parseCompareIds(value: string | null): number[] {
  const ids = (value ?? "").split(",").filter((part) => /^\d+$/.test(part));
  return [...new Set(ids.map(Number))];
}

/**
 * The homes picked to compare, kept in the address (?compare=3,4).
 * `facilityIds` are the homes on this page; picks from elsewhere are ignored.
 */
export function useCompareSelection(facilityIds: number[]) {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const navigationType = useNavigationType();

  const compare = params.get("compare");
  const isPanelOpen = params.has("facility");
  const ids = parseCompareIds(compare)
    .filter((id) => facilityIds.includes(id))
    .slice(0, MAX_COMPARE);
  const isFull = ids.length >= MAX_COMPARE;

  // Going back closes the details panel, but it also returns to the address
  // from before the panel opened. Put back any pick made inside the panel.
  const previous = useRef({ compare, isPanelOpen });
  useEffect(() => {
    const before = previous.current;
    previous.current = { compare, isPanelOpen };
    const panelClosedByBack =
      navigationType === "POP" && before.isPanelOpen && !isPanelOpen;
    if (!panelClosedByBack || before.compare === compare) return;

    setParams(
      (current) => {
        if (before.compare) current.set("compare", before.compare);
        else current.delete("compare");
        return current;
      },
      { replace: true },
    );
  }, [compare, isPanelOpen, navigationType, setParams]);

  function toggle(id: number) {
    if (isFull && !ids.includes(id)) return;
    const next = ids.includes(id)
      ? ids.filter((other) => other !== id)
      : [...ids, id];
    setParams(
      (current) => {
        if (next.length > 0) current.set("compare", next.join(","));
        else current.delete("compare");
        return current;
      },
      { replace: true, state },
    );
  }

  return { ids, isFull, toggle };
}
