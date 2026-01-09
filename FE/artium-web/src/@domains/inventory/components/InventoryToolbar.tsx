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
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("artworks")}
          className={`cursor-pointer rounded-full px-4 py-2 text-base font-semibold transition ${
            activeTab === "artworks"
              ? "bg-slate-100 text-slate-900"
              : "text-slate-700 hover:text-slate-900"
          }`}
        >
          Artworks
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("artists")}
          className={`cursor-pointer rounded-full px-4 py-2 text-base font-semibold transition ${
            activeTab === "artists"
              ? "bg-slate-100 text-slate-900"
              : "text-slate-700 hover:text-slate-900"
          }`}
        >
          Artists
        </button>
      </div>

      <div className="flex flex-1 items-center justify-end gap-3">
        <div className="w-full max-w-md">
          <InventorySearchBox
            value={searchName}
            onChange={onSearchChange}
            placeholder="Search by artwork title"
            
          />
        </div>
        <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            aria-pressed={viewMode === "list"}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center transition ${
              viewMode === "list"
                ? "bg-slate-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-50"
            }`}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            aria-pressed={viewMode === "grid"}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center border-l border-slate-200 transition ${
              viewMode === "grid"
                ? "bg-slate-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-50"
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleFilterClick}
          className="h-10 gap-2 rounded-xl border-slate-200 bg-white text-[14px]! font-semibold text-slate-800 hover:bg-slate-50"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filter
        </Button>
      </div>
    </div>
  );
};
