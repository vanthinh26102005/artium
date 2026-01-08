// react
import { useMemo, useState } from "react";

// third-party
import { Plus } from "lucide-react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - components
import { Button } from "@shared/components/ui/button";

// @domains - inventory
import { InventoryBulkActionsBar } from "@domains/inventory/components/InventoryBulkActionsBar";
import { InventoryArtworkGrid } from "@domains/inventory/components/InventoryArtworkGrid";
import { InventoryArtworkList } from "@domains/inventory/components/InventoryArtworkList";
import { InventoryToolbar } from "@domains/inventory/components/InventoryToolbar";
import { InventoryExportModal } from "@domains/inventory/components/modals/InventoryExportModal";
import { useDebounce } from "@domains/inventory/hooks/useDebounce";
import { mockInventoryArtworks } from "@domains/inventory/mock/mockInventoryArtworks";
import { type InventoryViewMode } from "@domains/inventory/types/inventoryUi";

export const InventoryPage = () => {
  // -- state --
  const [searchName, setSearchName] = useState("");
  const [viewMode, setViewMode] = useState<InventoryViewMode>("grid");
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // -- derived --
  const artworks = mockInventoryArtworks;
  const debouncedSearchName = useDebounce(searchName, 400);
  const normalizedSearchName = debouncedSearchName.trim().toLowerCase();
  const filteredArtworks = useMemo(() => {
    if (!normalizedSearchName) {
      return artworks;
    }

    return artworks.filter(
      (artwork) =>
        artwork.title.toLowerCase().includes(normalizedSearchName) ||
        artwork.creatorName.toLowerCase().includes(normalizedSearchName),
    );
  }, [artworks, normalizedSearchName]);
  const idsOnPage = useMemo(
    () => filteredArtworks.map((artwork) => artwork.id),
    [filteredArtworks],
  );

  // -- handlers --
  const handleSearchChange = (value: string) => {
    setSearchName(value);
  };

  const handleViewModeChange = (nextViewMode: InventoryViewMode) => {
    setViewMode(nextViewMode);
  };

  const handleOpenExportModal = () => {
    setIsExportModalOpen(true);
  };

  const handleCloseExportModal = () => {
    setIsExportModalOpen(false);
  };

  // -- render --
  return (
    <>
      <Metadata title="Inventory | Artium" />
      <div className="p-6 min-h-screen">
        <div className="rounded-3xl border border-black/10 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 px-6 py-5">
            <h1 className="text-xl font-semibold text-slate-900">Inventory</h1>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-blue-500 bg-white text-blue-600 hover:bg-blue-50"
              >
                <Plus className="h-4 w-4" />
                New folder
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-blue-500 bg-white text-blue-600 hover:bg-blue-50"
              >
                <Plus className="h-4 w-4" />
                Upload Artwork
              </Button>
            </div>
          </div>
          <InventoryToolbar
            searchName={searchName}
            onSearchChange={handleSearchChange}
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
            filteredCount={filteredArtworks.length}
            totalCount={artworks.length}
          />
          <InventoryBulkActionsBar
            idsOnPage={idsOnPage}
            onOpenExport={handleOpenExportModal}
          />
          <div className="px-6 pb-6">
            {viewMode === "grid" ? (
              <InventoryArtworkGrid artworks={filteredArtworks} />
            ) : (
              <InventoryArtworkList artworks={filteredArtworks} />
            )}
          </div>
        </div>
      </div>
      <InventoryExportModal
        isOpen={isExportModalOpen}
        onClose={handleCloseExportModal}
      />
    </>
  );
};
