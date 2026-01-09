// @domains - inventory
import { InventoryArtworkGridViewItem } from "@domains/inventory/components/InventoryArtworkGridViewItem";
import { type InventoryArtwork } from "@domains/inventory/types/inventoryArtwork";

type InventoryArtworkGridProps = {
  artworks: InventoryArtwork[];
  onEdit: (artwork: InventoryArtwork) => void;
  onDelete: (artwork: InventoryArtwork) => void;
  onMove: (artwork: InventoryArtwork) => void;
};

export const InventoryArtworkGrid = ({
  artworks,
  onEdit,
  onDelete,
  onMove,
}: InventoryArtworkGridProps) => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      {artworks.map((artwork) => (
        <InventoryArtworkGridViewItem
          key={artwork.id}
          artwork={artwork}
          onEdit={onEdit}
          onDelete={onDelete}
          onMove={onMove}
        />
      ))}
    </div>
  );
};
