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
import { Textarea } from "@shared/components/ui/textarea";

type CreateFolderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string) => void;
};

export const CreateFolderModal = ({
  isOpen,
  onClose,
  onCreate,
}: CreateFolderModalProps) => {
  // -- state --
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  // -- derived --
  const isCreateDisabled = name.trim().length === 0;

  // -- handlers --
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const handleCreate = () => {
    if (isCreateDisabled) {
      return;
    }

    onCreate(name.trim(), description.trim());
  };

  useEffect(() => {
    if (!isOpen) {
      setName("");
      setDescription("");
    }
  }, [isOpen]);

  // -- render --
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl border border-black/10 bg-white px-6 pb-6 pt-8">
        <DialogHeader className="px-0 text-left">
          <DialogTitle className="text-lg font-semibold text-slate-900">
            New folder
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              Folder name
            </label>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Collector Picks"
              className="h-10 rounded-full border-black/10"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              Description (optional)
            </label>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add a short note"
              className="min-h-[96px] rounded-2xl border-black/10 text-sm"
            />
          </div>
        </div>
        <DialogFooter className="gap-2 px-0 pt-4">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleCreate} disabled={isCreateDisabled}>
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
