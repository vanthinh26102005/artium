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
  gridClassName: string;
  onEdit: (artwork: InventoryArtwork) => void;
  onDelete: (artwork: InventoryArtwork) => void;
  onMove: (artwork: InventoryArtwork) => void;
};

const STATUS_DOT_STYLES: Record<InventoryArtworkStatus, string> = {
  Draft: "bg-amber-500",
  Hidden: "bg-slate-400",
};

const VISIBILITY_LABELS: Record<InventoryArtworkStatus, string> = {
  Draft: "Shown on profile",
  Hidden: "Hidden on profile",
};

const DIMENSIONS_PLACEHOLDER = "36 × 24 × 1.9 in";

export const InventoryArtworkListViewItem = ({
  artwork,
  gridClassName,
  onEdit,
  onDelete,
  onMove,
}: InventoryArtworkListViewItemProps) => {
  // -- state --
  const selectedIds = useInventorySelectionStore((state) => state.selectedIds);
  const toggle = useInventorySelectionStore((state) => state.toggle);

  // -- derived --
  const statusDotClassName =
    STATUS_DOT_STYLES[artwork.status] ?? STATUS_DOT_STYLES.Hidden;
  const priceLabel =
    typeof artwork.price === "number"
      ? `US$${artwork.price.toLocaleString("en-US")}`
      : "—";
  const isSelected = selectedIds.includes(artwork.id);
  const visibilityLabel =
    VISIBILITY_LABELS[artwork.status] ?? VISIBILITY_LABELS.Hidden;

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
      className={`rounded-2xl border border-black/10 bg-white px-4 py-3 transition hover:bg-slate-50 ${
        isSelected ? "ring-1 ring-blue-200" : ""
      }`}
    >
      <div className={gridClassName}>
        <div className="flex items-center justify-center">
          <Checkbox
            checked={isSelected}
            onCheckedChange={handleToggleSelection}
            aria-label={`Select ${artwork.title}`}
            className="border-black/30 bg-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
          />
        </div>
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-[#F5F5F5]">
            <img
              src={artwork.thumbnailUrl}
              alt={artwork.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-900">
              {artwork.title}
            </p>
            <p className="truncate text-sm text-slate-600">
              {artwork.creatorName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-base font-semibold text-slate-800">
          <span className={`h-2 w-2 rounded-full ${statusDotClassName}`} />
          {artwork.status}
        </div>
        <div className="text-sm font-semibold text-slate-900">{priceLabel}</div>
        <div className="text-sm text-slate-600">—</div>
        <div className="text-sm text-slate-600">{DIMENSIONS_PLACEHOLDER}</div>
        <div className="text-sm text-slate-600">—</div>
        <div className="text-xs text-slate-500">—</div>
        <div className="text-xs font-semibold text-slate-500">
          {visibilityLabel}
        </div>
        <div className="flex justify-end">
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
    </div>
  );
};
