// @shared - components
import { Button } from "@shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";

type ConfirmDeleteModalProps = {
  isOpen: boolean;
  artworkTitle: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export const ConfirmDeleteModal = ({
  isOpen,
  artworkTitle,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) => {
  // -- state --

  // -- derived --

  // -- handlers --
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onCancel();
    }
  };

  const handleConfirm = () => {
    onConfirm();
  };

  // -- render --
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl border border-black/10 bg-white px-6 pb-6 pt-8">
        <DialogHeader className="px-0 text-left">
          <DialogTitle className="text-lg font-semibold text-slate-900">
            Delete artwork?
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-slate-600">
          Are you sure you want to delete <span className="font-medium">{artworkTitle}</span>?
        </p>
        <DialogFooter className="gap-2 px-0 pt-4">
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleConfirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
