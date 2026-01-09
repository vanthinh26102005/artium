// third-party
import {
  Copy,
  Eye,
  Folder,
  Link2,
  MoreHorizontal,
  Pencil,
  Repeat2,
  Trash2,
} from "lucide-react";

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

type InventoryArtworkListViewItemProps = {
  artwork: InventoryArtwork;
  onEdit: (artwork: InventoryArtwork) => void;
  onDelete: (artwork: InventoryArtwork) => void;
  onMove: (artwork: InventoryArtwork) => void;
};

const STATUS_BADGE_STYLES: Record<InventoryArtworkStatus, string> = {
  Draft: "border-amber-200 bg-amber-50 text-amber-700",
  Hidden: "border-slate-200 bg-slate-100 text-slate-600",
};

export const InventoryArtworkListViewItem = ({
  artwork,
  onEdit,
  onDelete,
  onMove,
}: InventoryArtworkListViewItemProps) => {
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

  const handleDuplicate = () => {
    if (typeof window !== "undefined") {
      window.alert(`Duplicate "${artwork.title}" (stub)`);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      window.alert(`Copy link for "${artwork.title}" (stub)`);
    }
  };

  const handleChangeToDraft = () => {
    if (typeof window !== "undefined") {
      window.alert(`Change "${artwork.title}" to Draft (stub)`);
    }
  };

  const handleToggleVisibility = () => {
    if (typeof window !== "undefined") {
      window.alert(`Show "${artwork.title}" on profile (stub)`);
    }
  };

  // -- render --
  return (
    <div
      className={`flex min-h-[68px] items-center justify-between gap-4 px-4 py-3 transition hover:bg-slate-50 ${
        isSelected ? "bg-slate-50 ring-1 ring-black/10 ring-inset" : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Checkbox
          checked={isSelected}
          onCheckedChange={handleToggleSelection}
          aria-label={`Select ${artwork.title}`}
          className="border-black/20 bg-white data-[state=checked]:bg-slate-900 data-[state=checked]:text-white"
        />
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-[#F5F5F5]">
          <img
            src={artwork.thumbnailUrl}
            alt={artwork.title}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900">
            {artwork.title}
          </p>
          <p className="truncate text-xs text-[#898788]">
            {artwork.creatorName}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-end gap-1 text-right">
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeClassName}`}
          >
            {artwork.status}
          </span>
          {priceLabel ? (
            <span className="text-xs font-medium text-slate-900">
              {priceLabel}
            </span>
          ) : null}
        </div>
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
          <DropdownMenuContent
            align="end"
            className="w-64 rounded-2xl border-black/10 bg-white p-2 shadow-lg"
          >
            <DropdownMenuItem
              onSelect={handleEdit}
              className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
            >
              <Pencil className="h-4 w-4 text-slate-600" />
              Edit Artwork
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={handleChangeToDraft}
              className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
            >
              <Repeat2 className="h-4 w-4 text-slate-600" />
              Change to Draft
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={handleMove}
              className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
            >
              <Folder className="h-4 w-4 text-slate-600" />
              Move to folder
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={handleDuplicate}
              className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
            >
              <Copy className="h-4 w-4 text-slate-600" />
              Duplicate artwork
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={handleCopyLink}
              className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
            >
              <Link2 className="h-4 w-4 text-slate-600" />
              Copy link to this artwork
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={handleToggleVisibility}
              className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
            >
              <Eye className="h-4 w-4 text-slate-600" />
              Show Artwork on Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={handleDelete}
              className="gap-2 px-3 py-2 text-sm font-semibold text-rose-600"
            >
              <Trash2 className="h-4 w-4 text-rose-500" />
              Delete Artwork
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
