// react
import { useState } from "react";

// third-party
import {
  ChevronDown,
  FileDown,
  Folder,
  LayoutGrid,
  List,
  Lock,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

// @shared - components
import { Button } from "@shared/components/ui/button";
import { Checkbox } from "@shared/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@shared/components/ui/popover";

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
  onMoveSelected: () => void;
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
  onMoveSelected,
  onOpenExport,
}: InventoryToolbarProps) => {
  // -- state --
  const activeTab = useInventoryUiStore((state) => state.activeTab);
  const setActiveTab = useInventoryUiStore((state) => state.setActiveTab);
  const selectedIds = useInventorySelectionStore((state) => state.selectedIds);
  const clear = useInventorySelectionStore((state) => state.clear);
  const selectAll = useInventorySelectionStore((state) => state.selectAll);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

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
    onMoveSelected();
  };

  const handleOpenExport = () => {
    onOpenExport();
  };

  const handleCreatePrivateView = () => {
    if (typeof window !== "undefined") {
      window.alert("Create private view (stub)");
    }
  };

  const handleToggleStatus = (status: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((item) => item !== status)
        : [...prev, status]
    );
  };

  const handleCloseFilter = () => {
    setIsFilterOpen(false);
  };

  // -- render --
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      {isSelectionMode ? (
        <div className="flex min-h-[40px] flex-wrap items-center gap-4 text-sm font-semibold text-slate-900">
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
      ) : (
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
      )}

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
          <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-10 gap-2 rounded-xl border-slate-200 bg-white text-[14px]! font-semibold text-slate-800 hover:bg-slate-50"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="w-[320px] rounded-2xl border border-black/10 bg-white p-5 shadow-xl"
            >
              <div className="space-y-4">
                <p className="text-base font-semibold text-slate-700">Filters</p>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex h-12 w-full cursor-pointer items-center justify-between rounded-xl border border-black/10 px-4 text-sm font-semibold text-slate-500"
                    >
                      Status
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="w-64 rounded-2xl border-black/10 bg-white p-2 shadow-lg"
                  >
                    <div className="flex items-center gap-2 rounded-xl border border-black/10 px-3 py-2 text-sm text-slate-500">
                      <Search className="h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search..."
                        className="w-full bg-transparent text-sm text-slate-600 outline-none placeholder:text-slate-400"
                      />
                    </div>
                    <DropdownMenuItem
                      onSelect={(event) => event.preventDefault()}
                      className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-slate-900"
                    >
                      <Checkbox
                        checked={selectedStatuses.includes("Published")}
                        onCheckedChange={() => handleToggleStatus("Published")}
                        aria-label="Published status"
                        className="border-black/30 bg-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
                      />
                      Published
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(event) => event.preventDefault()}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-slate-900"
                    >
                      <Checkbox
                        checked={selectedStatuses.includes("Draft")}
                        onCheckedChange={() => handleToggleStatus("Draft")}
                        aria-label="Draft status"
                        className="border-black/30 bg-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
                      />
                      Draft
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <button
                  type="button"
                  className="flex h-12 w-full cursor-pointer items-center justify-between rounded-xl border border-black/10 px-4 text-sm font-semibold text-slate-500"
                >
                  Listing Type
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="flex h-12 w-full cursor-pointer items-center justify-between rounded-xl border border-black/10 px-4 text-sm font-semibold text-slate-500"
                >
                  Location
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="flex h-12 w-full cursor-pointer items-center justify-between rounded-xl border border-black/10 px-4 text-sm font-semibold text-slate-500"
                >
                  Custom tags
                  <ChevronDown className="h-4 w-4" />
                </button>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCloseFilter}
                    className="h-11 min-w-[120px] rounded-full border border-black/10 bg-white text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseFilter}
                    className="h-11 min-w-[120px] rounded-full bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        ) : null}
      </div>
    </div>
  );
};
