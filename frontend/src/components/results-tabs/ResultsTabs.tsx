import type { ReactNode } from "react";

interface ResultsTabsProps {
  facilityCount: number;
  compareCount: number;
  selectedTab: "facilities" | "compare";
  onTabChange: (tab: "facilities" | "compare") => void;
  facilitiesPanel: ReactNode;
  comparePanel: ReactNode;
}

export function ResultsTabs(_props: ResultsTabsProps) {
  return null;
}
