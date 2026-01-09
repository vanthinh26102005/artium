// @domains - inventory
import { InventoryArtworkListViewItem } from "@domains/inventory/components/InventoryArtworkListViewItem";
import { type InventoryArtwork } from "@domains/inventory/types/inventoryArtwork";

type InventoryArtworkListProps = {
  artworks: InventoryArtwork[];
  onEdit: (artwork: InventoryArtwork) => void;
  onDelete: (artwork: InventoryArtwork) => void;
  onMove: (artwork: InventoryArtwork) => void;
};

export const InventoryArtworkList = ({
  artworks,
  onEdit,
  onDelete,
  onMove,
}: InventoryArtworkListProps) => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return (
    <div className="flex flex-col divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10">
      {artworks.map((artwork) => (
        <InventoryArtworkListViewItem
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
