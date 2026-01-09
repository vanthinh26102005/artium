// react
import { useEffect, useState } from "react";

// third-party
import { Folder } from "lucide-react";

// @shared - components
import { Button } from "@shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@shared/components/ui/radio-group";

// @domains - inventory
import { type InventoryArtwork } from "@domains/inventory/types/inventoryArtwork";
import { type InventoryFolder } from "@domains/inventory/types/inventoryFolder";

const INVENTORY_DESTINATION_ID = "inventory-root";

type MoveArtworkModalProps = {
  isOpen: boolean;
  artwork: InventoryArtwork | null;
  folders: InventoryFolder[];
  onClose: () => void;
  onMove: (folderId?: string) => void;
};

export const MoveArtworkModal = ({
  isOpen,
  artwork,
  folders,
  onClose,
  onMove,
}: MoveArtworkModalProps) => {
  // -- state --
  const [selectedDestination, setSelectedDestination] = useState(
    INVENTORY_DESTINATION_ID,
  );

  // -- derived --
  const titleLabel = artwork ? `Move "${artwork.title}"` : "Move artwork";

  // -- handlers --
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const handleMove = () => {
    const destination =
      selectedDestination === INVENTORY_DESTINATION_ID
        ? undefined
        : selectedDestination;
    onMove(destination);
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setSelectedDestination(
      artwork?.folderId ?? INVENTORY_DESTINATION_ID,
    );
  }, [artwork?.folderId, isOpen]);

  // -- render --
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        size="2xl"
        className="rounded-3xl border border-black/10 bg-white px-8 pb-8 pt-10"
      >
        <DialogHeader className="px-0 text-center">
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            {titleLabel}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Select destination
          </p>
          <div className="mt-3 min-h-[360px] rounded-2xl border border-black/10">
            <RadioGroup
              value={selectedDestination}
              onValueChange={setSelectedDestination}
              className="gap-0 divide-y divide-black/10"
            >
              <label
                htmlFor="move-destination-inventory"
                className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium text-slate-900"
              >
                <RadioGroupItem
                  id="move-destination-inventory"
                  value={INVENTORY_DESTINATION_ID}
                  className="border-slate-400 text-blue-600"
                />
                Inventory
              </label>
              {folders.map((folder) => (
                <label
                  key={folder.id}
                  htmlFor={`move-destination-${folder.id}`}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium text-slate-900"
                >
                  <RadioGroupItem
                    id={`move-destination-${folder.id}`}
                    value={folder.id}
                    className="border-slate-400 text-blue-600"
                  />
                  <span className="inline-flex items-center gap-2">
                    <Folder className="h-4 w-4 text-slate-500" />
                    {folder.name}
                  </span>
                </label>
              ))}
            </RadioGroup>
          </div>
        </div>
        <DialogFooter className="gap-3 px-0 pt-6 sm:justify-center">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleMove} disabled={!artwork}>
            Move
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
