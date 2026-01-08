// @domains - inventory
import { InventorySearchBox } from "@domains/inventory/components/InventorySearchBox";
import { InventoryViewToggle } from "@domains/inventory/components/InventoryViewToggle";
import { type InventoryViewMode } from "@domains/inventory/types/inventoryUi";

type InventoryToolbarProps = {
  searchName: string;
  onSearchChange: (value: string) => void;
  viewMode: InventoryViewMode;
  onViewModeChange: (viewMode: InventoryViewMode) => void;
  filteredCount: number;
  totalCount: number;
};

export const InventoryToolbar = ({
  searchName,
  onSearchChange,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
}: InventoryToolbarProps) => {
  // -- state --

  // -- derived --
  const helperText = `Showing ${filteredCount} of ${totalCount}`;

  // -- handlers --

  // -- render --
  return (
    <div className="flex flex-col gap-2 border-t border-black/10 px-6 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <InventorySearchBox value={searchName} onChange={onSearchChange} />
        </div>
        <InventoryViewToggle viewMode={viewMode} onChange={onViewModeChange} />
      </div>
      <p className="text-xs text-slate-500">{helperText}</p>
    </div>
  );
};
