import { Tab, TabList, TabPanel, Tabs } from "react-aria-components";
import type { ReactNode } from "react";
import { MAX_COMPARE } from "../../features/compare/constants";

interface ResultsTabsProps {
  facilityCount: number;
  compareCount: number;
  selectedTab: "facilities" | "compare";
  onTabChange: (tab: "facilities" | "compare") => void;
  facilitiesPanel: ReactNode;
  comparePanel: ReactNode;
  header?: ReactNode;
}

function statusMessage(
  compareCount: number,
  selectedTab: "facilities" | "compare",
): string {
  if (compareCount === 0) {
    return `Tap "+ Compare" on up to ${MAX_COMPARE} homes, then open the Compare tab.`;
  }
  if (compareCount === 1) {
    return "1 home added. Add 1 more to compare.";
  }
  if (selectedTab === "compare") {
    return `Comparing ${compareCount} homes.`;
  }
  return `${compareCount} homes added. Open the Compare tab to see them side by side.`;
}

export function ResultsTabs({
  facilityCount,
  compareCount,
  selectedTab,
  onTabChange,
  facilitiesPanel,
  comparePanel,
  header,
}: ResultsTabsProps) {
  return (
    <Tabs
      selectedKey={selectedTab}
      onSelectionChange={(key) => {
        if (key === "facilities" || key === "compare") {
          onTabChange(key);
        }
      }}
      className="flex flex-col"
    >
      <div className="sticky top-0 z-10 bg-white">
        {header}
        <div className="px-4">
          <TabList
            aria-label="Results"
            className="mt-3 grid grid-cols-2 rounded-full bg-mist p-1"
          >
            <Tab
              id="facilities"
              className="flex min-h-11 items-center justify-center rounded-full px-4 text-center text-sm font-medium text-navy data-[selected]:bg-white data-[selected]:shadow-sm"
            >
              Facilities ({facilityCount})
            </Tab>
            <Tab
              id="compare"
              className="flex min-h-11 items-center justify-center rounded-full px-4 text-center text-sm font-medium text-navy data-[selected]:bg-white data-[selected]:shadow-sm"
            >
              Compare ({compareCount}/{MAX_COMPARE})
            </Tab>
          </TabList>
          <p role="status" className="mb-3 mt-2 text-sm text-muted">
            {statusMessage(compareCount, selectedTab)}
          </p>
        </div>
      </div>
      <TabPanel id="facilities" className="mt-4">
        {facilitiesPanel}
      </TabPanel>
      <TabPanel id="compare" className="mt-4">
        {comparePanel}
      </TabPanel>
    </Tabs>
  );
}
