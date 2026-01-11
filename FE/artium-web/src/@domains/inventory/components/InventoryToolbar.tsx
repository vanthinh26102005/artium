// third-party
import {
  FileDown,
  Folder,
  LayoutGrid,
  List,
  Lock,
  SlidersHorizontal,
  X,
} from "lucide-react";

// @shared - components
import { Button } from "@shared/components/ui/button";

// @domains - inventory
import { InventorySearchBox } from "@domains/inventory/components/InventorySearchBox";
import { useInventorySelectionStore } from "@domains/inventory/stores/useInventorySelectionStore";
import { useInventoryUiStore } from "@domains/inventory/stores/useInventoryUiStore";
import { type InventoryViewMode } from "@domains/inventory/types/inventoryUi";

type InventoryToolbarProps = {
  searchName: string;
  onSearchChange: (value: string) => void;
  viewMode: InventoryViewMode;
  onViewModeChange: (viewMode: InventoryViewMode) => void;
  filteredCount: number;
  totalCount: number;
  idsOnPage: string[];
  onOpenExport: () => void;
};

export const InventoryToolbar = ({
  searchName,
  onSearchChange,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
  idsOnPage,
  onOpenExport,
}: InventoryToolbarProps) => {
  // -- state --
  const activeTab = useInventoryUiStore((state) => state.activeTab);
  const setActiveTab = useInventoryUiStore((state) => state.setActiveTab);
  const selectedIds = useInventorySelectionStore((state) => state.selectedIds);
  const clear = useInventorySelectionStore((state) => state.clear);
  const selectAll = useInventorySelectionStore((state) => state.selectAll);

  // -- derived --
  const selectedCount = selectedIds.length;
  const isSelectionMode = selectedCount > 0;
  const isSelectAllDisabled = idsOnPage.length === 0;
  const searchPlaceholder =
    activeTab === "artists" ? "Search by artist name" : "Search by artwork title";
  const showFilterButton = activeTab !== "artists";

  // -- handlers --
  const handleClearSelection = () => {
    clear();
  };

  const handleSelectAllOnPage = () => {
    if (isSelectAllDisabled) {
      return;
    }

    selectAll(idsOnPage);
  };

  const handleMoveToFolder = () => {
    if (typeof window !== "undefined") {
      window.alert("Move selected to folder (stub)");
    }
  };

  const handleOpenExport = () => {
    onOpenExport();
  };

  const handleCreatePrivateView = () => {
    if (typeof window !== "undefined") {
      window.alert("Create private view (stub)");
    }
  };

  const handleFilterClick = () => {
    if (typeof window !== "undefined") {
      window.alert("Filter functionality (stub)");
    }
  };

  // -- render --
  if (isSelectionMode) {
    return (
      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-900">
        <button
          type="button"
          onClick={handleClearSelection}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-slate-600 transition hover:text-slate-900"
          aria-label="Clear selection"
        >
          <X className="h-5 w-5" />
        </button>
        <span>{selectedCount} selected</span>
        <button
          type="button"
          onClick={handleSelectAllOnPage}
          disabled={isSelectAllDisabled}
          className="cursor-pointer text-slate-900 transition hover:text-slate-700 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          Select All
        </button>
        <span className="h-5 w-px bg-slate-200" />
        <button
          type="button"
          onClick={handleMoveToFolder}
          className="inline-flex cursor-pointer items-center gap-2 text-slate-900 transition hover:text-slate-700"
        >
          <Folder className="h-4 w-4 text-slate-500" />
          Move to folder
        </button>
        <button
          type="button"
          onClick={handleOpenExport}
          className="inline-flex cursor-pointer items-center gap-2 text-slate-900 transition hover:text-slate-700"
        >
          <FileDown className="h-4 w-4 text-slate-500" />
          Export as
        </button>
        <button
          type="button"
          onClick={handleCreatePrivateView}
          className="inline-flex cursor-pointer items-center gap-2 text-slate-400 transition hover:text-slate-500"
        >
          <Lock className="h-4 w-4 text-slate-400" />
          Create private view
        </button>
      </div>
    );
  }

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
            placeholder={searchPlaceholder}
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
        {showFilterButton ? (
          <Button
            variant="outline"
            size="sm"
            onClick={handleFilterClick}
            className="h-10 gap-2 rounded-xl border-slate-200 bg-white text-[14px]! font-semibold text-slate-800 hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
          </Button>
        ) : null}
      </div>
    </div>
  );
};
