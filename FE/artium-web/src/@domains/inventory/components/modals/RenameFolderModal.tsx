// react
import { useEffect, useState } from "react";

// @shared - components
import { Button } from "@shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { Input } from "@shared/components/ui/input";

// @domains - inventory
import { type InventoryFolder } from "@domains/inventory/types/inventoryFolder";

const MAX_FOLDER_NAME = 80;

type RenameFolderModalProps = {
  isOpen: boolean;
  folder: InventoryFolder | null;
  onClose: () => void;
  onSave: (name: string) => void;
};

export const RenameFolderModal = ({
  isOpen,
  folder,
  onClose,
  onSave,
}: RenameFolderModalProps) => {
  // -- state --
  const [name, setName] = useState("");

  // -- derived --
  const trimmedName = name.trim();
  const isSaveDisabled = trimmedName.length === 0;

  // -- handlers --
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const handleSave = () => {
    if (isSaveDisabled) {
      return;
    }

    onSave(trimmedName);
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setName(folder?.name ?? "");
  }, [folder?.name, isOpen]);

  // -- render --
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        size="2xl"
        className="overflow-hidden rounded-3xl border border-white/30 bg-white/95 p-0 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] backdrop-blur-xl"
        style={{
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
        }}
      >
        <div className="flex flex-col">
          {/* Header */}
          <div className="border-b border-black/10 px-6 py-4">
            <DialogHeader className="px-0">
              <DialogTitle className="text-xl font-semibold text-slate-900 lg:text-2xl">
                Rename Folder
              </DialogTitle>
            </DialogHeader>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 lg:text-sm">
                Folder name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Folder name"
                  maxLength={MAX_FOLDER_NAME}
                  className="h-12 rounded-full border-black/10 bg-white pr-14 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-blue-500"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  {name.length}/{MAX_FOLDER_NAME}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-black/10 px-6 py-6">
            <DialogFooter className="gap-4 px-0 justify-center">
              <Button
                variant="outline"
                size="lg"
                onClick={onClose}
                className="h-12 min-w-[140px] rounded-full border-black/10 bg-white px-10 text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Button>
              <Button
                size="lg"
                onClick={handleSave}
                disabled={isSaveDisabled}
                className="h-12 min-w-[140px] rounded-full bg-blue-600 px-10 text-base font-semibold text-white hover:bg-blue-700 hover:shadow-lg disabled:bg-slate-200 disabled:text-slate-400"
              >
                Save
              </Button>
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
