export type GroupName = "Care" | "Living" | "Lifestyle" | "Other";

const GROUP_ASSIGNMENTS: Record<string, GroupName> = {
  Podiatry: "Care",
  Physio: "Care",
  "Physio Therapy": "Care",
  "Dementia care": "Care",
  "Dementia Care": "Care",
  Medical: "Care",
  Nursing: "Care",
  Healthcare: "Care",
  "Wound Care": "Care",
  "Palliative Care": "Care",
  Food: "Living",
  Room: "Living",
  Dining: "Living",
  Meals: "Living",
  Laundry: "Living",
  Cleaning: "Living",
  Housekeeping: "Living",
  Accommodation: "Living",
  Gym: "Lifestyle",
  "Swimming Pool": "Lifestyle",
  "Movie Theatre": "Lifestyle",
  Library: "Lifestyle",
  Outings: "Lifestyle",
  Bowling: "Lifestyle",
  "Library and Internet": "Lifestyle",
  "Social Activities": "Lifestyle",
  Art: "Lifestyle",
  Music: "Lifestyle",
  Garden: "Lifestyle",
};

const GROUP_ORDER: GroupName[] = ["Care", "Living", "Lifestyle", "Other"];

export function groupServices(services: string[]): Map<GroupName, string[]> {
  const groups = new Map<GroupName, string[]>();

  for (const service of services) {
    const group: GroupName = GROUP_ASSIGNMENTS[service] ?? "Other";
    const existing = groups.get(group) ?? [];
    groups.set(group, [...existing, service]);
  }

  return new Map(
    GROUP_ORDER.filter((g) => groups.has(g)).map((g) => [
      g,
      groups.get(g) ?? [],
    ]),
  );
}
