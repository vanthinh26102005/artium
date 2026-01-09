// third-party
import { MoreHorizontal } from "lucide-react";

// @shared - components
import { Checkbox } from "@shared/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu";

// @domains - inventory
import {
  type InventoryArtwork,
  type InventoryArtworkStatus,
} from "@domains/inventory/types/inventoryArtwork";
import { useInventorySelectionStore } from "@domains/inventory/stores/useInventorySelectionStore";

type InventoryArtworkGridViewItemProps = {
  artwork: InventoryArtwork;
  onEdit: (artwork: InventoryArtwork) => void;
  onDelete: (artwork: InventoryArtwork) => void;
  onMove: (artwork: InventoryArtwork) => void;
};

const STATUS_BADGE_STYLES: Record<InventoryArtworkStatus, string> = {
  Draft: "border-amber-200 bg-amber-50 text-amber-700",
  Hidden: "border-slate-200 bg-slate-100 text-slate-600",
};

export const InventoryArtworkGridViewItem = ({
  artwork,
  onEdit,
  onDelete,
  onMove,
}: InventoryArtworkGridViewItemProps) => {
  // -- state --
  const selectedIds = useInventorySelectionStore((state) => state.selectedIds);
  const toggle = useInventorySelectionStore((state) => state.toggle);

  // -- derived --
  const badgeClassName =
    STATUS_BADGE_STYLES[artwork.status] ?? STATUS_BADGE_STYLES.Hidden;
  const priceLabel =
    typeof artwork.price === "number"
      ? `$${artwork.price.toLocaleString("en-US")}`
      : null;
  const isSelected = selectedIds.includes(artwork.id);

  // -- handlers --
  const handleToggleSelection = () => {
    toggle(artwork.id);
  };

  const handleEdit = () => {
    onEdit(artwork);
  };

  const handleDelete = () => {
    onDelete(artwork);
  };

  const handleMove = () => {
    onMove(artwork);
  };

  // -- render --
  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition-shadow hover:shadow-lg ${
        isSelected ? "ring-2 ring-black/20" : ""
      }`}
    >
      <div className="absolute left-3 top-3 z-10">
        <Checkbox
          checked={isSelected}
          onCheckedChange={handleToggleSelection}
          aria-label={`Select ${artwork.title}`}
          className="border-black/20 bg-white data-[state=checked]:bg-slate-900 data-[state=checked]:text-white"
        />
      </div>
      <div className="absolute right-3 top-3 z-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              onClick={(event) => event.stopPropagation()}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
              aria-label="Artwork actions"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <DropdownMenuItem onSelect={handleEdit}>Edit</DropdownMenuItem>
            <DropdownMenuItem onSelect={handleMove}>
              Move to folder
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleDelete}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex h-[150px] items-center justify-center bg-[#F5F5F5]">
        <img
          src={artwork.thumbnailUrl}
          alt={artwork.title}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>
      <div className="flex min-h-[100px] flex-1 flex-col gap-1 px-3 pb-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium text-slate-900">
            {artwork.title}
          </h3>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClassName}`}
          >
            {artwork.status}
          </span>
        </div>
        <p className="text-xs text-[#898788]">{artwork.creatorName}</p>
        {priceLabel ? (
          <p className="text-xs font-medium text-slate-900">{priceLabel}</p>
        ) : null}
      </div>
    </article>
  );
};
