// react
import { useState } from "react";

// third-party
import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";

// @shared - components
import { Button } from "@shared/components/ui/button";

// @domains - inventory
import { InventorySearchBox } from "@domains/inventory/components/InventorySearchBox";
import { type InventoryViewMode } from "@domains/inventory/types/inventoryUi";

type InventoryToolbarProps = {
  searchName: string;
  onSearchChange: (value: string) => void;
  viewMode: InventoryViewMode;
  onViewModeChange: (viewMode: InventoryViewMode) => void;
  filteredCount: number;
  totalCount: number;
};

type TabType = "artworks" | "artists";

export const InventoryToolbar = ({
  searchName,
  onSearchChange,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
}: InventoryToolbarProps) => {
  // -- state --
  const [activeTab, setActiveTab] = useState<TabType>("artworks");

  // -- derived --

  // -- handlers --
  const handleFilterClick = () => {
    if (typeof window !== "undefined") {
      window.alert("Filter functionality (stub)");
    }
  };

  // -- render --
  return (
    <div className="border-t border-black/10 px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("artworks")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeTab === "artworks"
                ? "bg-slate-100 text-slate-900"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Artworks
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("artists")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeTab === "artists"
                ? "bg-slate-100 text-slate-900"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Artists
          </button>
        </div>

        {/* Center: Search */}
        <div className="flex-1 max-w-md">
          <InventorySearchBox
            value={searchName}
            onChange={onSearchChange}
            placeholder="Search by artwork title"
          />
        </div>

        {/* Right: View toggles and Filter */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            aria-pressed={viewMode === "list"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${
              viewMode === "list"
                ? "border-slate-300 bg-slate-100 text-slate-900"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            aria-pressed={viewMode === "grid"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${
              viewMode === "grid"
                ? "border-slate-300 bg-slate-100 text-slate-900"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleFilterClick}
            className="h-9 gap-2 rounded-lg border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>
    </div>
  );
};
