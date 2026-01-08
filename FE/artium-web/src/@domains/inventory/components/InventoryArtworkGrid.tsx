// @domains - inventory
import { InventoryArtworkGridViewItem } from "@domains/inventory/components/InventoryArtworkGridViewItem";
import { type InventoryArtwork } from "@domains/inventory/types/inventoryArtwork";

type InventoryArtworkGridProps = {
  artworks: InventoryArtwork[];
};

export const InventoryArtworkGrid = ({
  artworks,
}: InventoryArtworkGridProps) => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      {artworks.map((artwork) => (
        <InventoryArtworkGridViewItem key={artwork.id} artwork={artwork} />
      ))}
    </div>
  );
};
