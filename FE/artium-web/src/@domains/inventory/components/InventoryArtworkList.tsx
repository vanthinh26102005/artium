// react
import { useState } from "react";

// next
import Link from "next/link";

// third-party
import { EyeOff, Folder, GripVertical, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

// @shared - components
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu";

// @domains - inventory
import { InventoryArtworkListViewItem } from "@domains/inventory/components/InventoryArtworkListViewItem";
import { useInventoryDataStore } from "@domains/inventory/stores/useInventoryDataStore";
import { type InventoryArtwork } from "@domains/inventory/types/inventoryArtwork";
import { type InventoryFolder } from "@domains/inventory/types/inventoryFolder";

type InventoryArtworkListProps = {
  artworks: InventoryArtwork[];
  folders?: Array<InventoryFolder & { itemCount: number }>;
  onEdit: (artwork: InventoryArtwork) => void;
  onDelete: (artwork: InventoryArtwork) => void;
  onMove: (artwork: InventoryArtwork) => void;
  onOpenDetails: (artwork: InventoryArtwork) => void;
  onRenameFolder?: (folder: InventoryFolder) => void;
  onDeleteFolder?: (folder: InventoryFolder) => void;
  onHideFolder?: (folder: InventoryFolder) => void;
};

export const InventoryArtworkList = ({
  artworks,
  folders = [],
  onEdit,
  onDelete,
  onMove,
  onOpenDetails,
  onRenameFolder,
  onDeleteFolder,
  onHideFolder,
}: InventoryArtworkListProps) => {
  // -- state --
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const reorderFolders = useInventoryDataStore((state) => state.reorderFolders);

  // -- handlers --
  const handleDragStart = (index: number) => (e: React.DragEvent) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (index: number) => (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (index: number) => (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      reorderFolders(draggedIndex, index);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // -- render --
  return (
    <div className="space-y-6">
      {folders.map((folder, index) => (
        <div
          key={folder.id}
          draggable
          onDragStart={handleDragStart(index)}
          onDragOver={handleDragOver(index)}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop(index)}
          onDragEnd={handleDragEnd}
          className={`flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-4 transition-all ${
            draggedIndex === index ? "opacity-50" : ""
          } ${
            dragOverIndex === index ? "border-blue-500 bg-blue-50" : ""
          }`}
        >
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="inline-flex h-8 w-8 cursor-grab items-center justify-center text-slate-400 transition hover:text-slate-500 active:cursor-grabbing"
              aria-label="Drag to reorder folder"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <GripVertical className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3">
              <Folder className="h-5 w-5 text-slate-500" />
              <Link
                href={`/inventory/folder/${folder.id}`}
                className="text-lg font-semibold text-slate-900 hover:underline"
              >
                {folder.name}
              </Link>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-slate-500 transition hover:text-slate-700"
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
                className="gap-2 px-3 py-2 text-base font-semibold text-slate-900"
              >
                <Pencil className="h-4 w-4 text-slate-600" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => onDeleteFolder?.(folder)}
                className="gap-2 px-3 py-2 text-base font-semibold text-rose-600"
              >
                <Trash2 className="h-4 w-4 text-rose-500" />
                Delete folder
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => onHideFolder?.(folder)}
                className="gap-2 px-3 py-2 text-base font-semibold text-slate-900"
              >
                <EyeOff className="h-4 w-4 text-slate-600" />
                Hide folder on profile
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ))}

      {artworks.map((artwork) => (
        <InventoryArtworkListViewItem
          key={artwork.id}
          artwork={artwork}
          onEdit={onEdit}
          onDelete={onDelete}
          onMove={onMove}
          onOpenDetails={onOpenDetails}
        />
      ))}
    </div>
  );
};
