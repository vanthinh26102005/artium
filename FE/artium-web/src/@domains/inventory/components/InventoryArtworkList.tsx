// next
import Link from "next/link";

// third-party
import { ArrowUpDown, EyeOff, Folder, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

// @shared - components
import { Checkbox } from "@shared/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu";

// @domains - inventory
import { InventoryArtworkListViewItem } from "@domains/inventory/components/InventoryArtworkListViewItem";
import { useInventorySelectionStore } from "@domains/inventory/stores/useInventorySelectionStore";
import { type InventoryArtwork } from "@domains/inventory/types/inventoryArtwork";
import { type InventoryFolder } from "@domains/inventory/types/inventoryFolder";

type InventoryArtworkListProps = {
  artworks: InventoryArtwork[];
  folders?: Array<InventoryFolder & { itemCount: number }>;
  onEdit: (artwork: InventoryArtwork) => void;
  onDelete: (artwork: InventoryArtwork) => void;
  onMove: (artwork: InventoryArtwork) => void;
  onRenameFolder?: (folder: InventoryFolder) => void;
  onDeleteFolder?: (folder: InventoryFolder) => void;
  onHideFolder?: (folder: InventoryFolder) => void;
};

const TABLE_GRID_CLASSNAME =
  "grid min-w-[1040px] grid-cols-[36px_minmax(260px,2.2fr)_minmax(150px,1fr)_minmax(110px,0.7fr)_minmax(70px,0.4fr)_minmax(160px,1fr)_minmax(160px,1fr)_minmax(160px,1fr)_minmax(170px,1fr)_40px] items-center gap-3";

export const InventoryArtworkList = ({
  artworks,
  folders = [],
  onEdit,
  onDelete,
  onMove,
  onRenameFolder,
  onDeleteFolder,
  onHideFolder,
}: InventoryArtworkListProps) => {
  // -- state --
  const selectedIds = useInventorySelectionStore((state) => state.selectedIds);
  const selectAll = useInventorySelectionStore((state) => state.selectAll);
  const unselectAll = useInventorySelectionStore((state) => state.unselectAll);

  // -- derived --
  const artworkIds = artworks.map((artwork) => artwork.id);
  const hasArtworks = artworkIds.length > 0;
  const isAllSelected =
    hasArtworks && artworkIds.every((id) => selectedIds.includes(id));

  // -- handlers --
  const handleToggleAll = () => {
    if (!hasArtworks) {
      return;
    }

    if (isAllSelected) {
      unselectAll(artworkIds);
      return;
    }

    selectAll(artworkIds);
  };

  // -- render --
  return (
    <div className="overflow-hidden rounded-2xl bg-white">
      <div className="overflow-x-auto px-4 pb-5 pt-4">
        <div className="min-w-[1180px] space-y-3">
          <div className="rounded-full border border-black/10 bg-slate-100 px-4 py-2">
            <div className={TABLE_GRID_CLASSNAME}>
              <div className="flex items-center justify-center">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={handleToggleAll}
                  aria-label="Select all artworks"
                  className="border-black/30 bg-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
                />
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                Artwork title
                <ArrowUpDown className="h-3 w-3 text-slate-400" />
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                Listing status
                <ArrowUpDown className="h-3 w-3 text-slate-400" />
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                Price
                <ArrowUpDown className="h-3 w-3 text-slate-400" />
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                Qty
                <ArrowUpDown className="h-3 w-3 text-slate-400" />
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                Dimensions
                <ArrowUpDown className="h-3 w-3 text-slate-400" />
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                Location
                <ArrowUpDown className="h-3 w-3 text-slate-400" />
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                Custom Tags
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                Visibility
              </div>
              <div />
            </div>
          </div>

          {folders.map((folder) => (
            <div
              key={folder.id}
              className="rounded-2xl border border-black/10 bg-slate-50 px-4 py-3"
            >
              <div className={TABLE_GRID_CLASSNAME}>
                <div />
                <div className="flex min-w-0 items-center gap-2">
                  <Folder className="h-4 w-4 text-slate-500" />
                  <Link
                    href={`/inventory/folder/${folder.id}`}
                    className="truncate text-base font-semibold text-slate-900 hover:underline"
                  >
                    {folder.name}
                  </Link>
                </div>
                <span className="text-xs text-slate-400">—</span>
                <span className="text-xs text-slate-400">—</span>
                <span className="text-xs text-slate-400">—</span>
                <span className="text-xs text-slate-400">—</span>
                <span className="text-xs text-slate-400">—</span>
                <span className="text-xs text-slate-400">—</span>
                <span className="text-xs text-slate-400">—</span>
                <div className="flex justify-end">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50"
                        aria-label="Folder actions"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-56 rounded-2xl border-black/10 bg-white p-2 shadow-lg"
                    >
                      <DropdownMenuItem
                        onSelect={() => onRenameFolder?.(folder)}
                        className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
                      >
                        <Pencil className="h-4 w-4 text-slate-600" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => onDeleteFolder?.(folder)}
                        className="gap-2 px-3 py-2 text-sm font-semibold text-rose-600"
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                        Delete folder
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => onHideFolder?.(folder)}
                        className="gap-2 px-3 py-2 text-sm font-semibold text-slate-900"
                      >
                        <EyeOff className="h-4 w-4 text-slate-600" />
                        Hide folder on profile
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          ))}

          {artworks.map((artwork) => (
            <InventoryArtworkListViewItem
              key={artwork.id}
              artwork={artwork}
              gridClassName={TABLE_GRID_CLASSNAME}
              onEdit={onEdit}
              onDelete={onDelete}
              onMove={onMove}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
