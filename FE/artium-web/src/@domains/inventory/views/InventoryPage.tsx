// third-party
import { Plus } from "lucide-react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - components
import { Button } from "@shared/components/ui/button";

// @domains - inventory
import { InventoryArtworkGrid } from "@domains/inventory/components/InventoryArtworkGrid";
import { mockInventoryArtworks } from "@domains/inventory/mock/mockInventoryArtworks";

export const InventoryPage = () => {
  // -- state --

  // -- derived --
  const artworks = mockInventoryArtworks;

  // -- handlers --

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
          <div className="px-6 pb-6">
            <InventoryArtworkGrid artworks={artworks} />
          </div>
        </div>
      </div>
    </>
  );
};
