import type { Facility } from "../../api/client";

export type SortKey = "rating" | "cost" | "services";

export function parseSortKey(value: string | null): SortKey {
  if (value === "cost" || value === "services") return value;
  return "rating";
}

export function sortFacilities(
  facilities: Facility[],
  sort: SortKey,
): Facility[] {
  return [...facilities].sort((a, b) => {
    if (sort === "rating") {
      if (b.rating !== a.rating) return b.rating - a.rating;
      if (a.cost_cents !== b.cost_cents) return a.cost_cents - b.cost_cents;
    } else if (sort === "cost") {
      if (a.cost_cents !== b.cost_cents) return a.cost_cents - b.cost_cents;
      if (b.rating !== a.rating) return b.rating - a.rating;
    } else {
      const diff = b.services.length - a.services.length;
      if (diff !== 0) return diff;
      if (b.rating !== a.rating) return b.rating - a.rating;
    }
    const nameCmp = a.name.localeCompare(b.name);
    if (nameCmp !== 0) return nameCmp;
    return a.id - b.id;
  });
}
