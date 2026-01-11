// @shared - components
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@shared/components/ui/dialog";

// @domains - events
import { CreateEventForm } from "@domains/events/forms/CreateEventForm";

type CreateEventModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const CreateEventModal = ({
  open,
  onOpenChange,
}: CreateEventModalProps) => {
  // -- render --
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="3xl"
        className="max-h-[90vh] overflow-hidden rounded-2xl bg-white p-0 pb-0 pt-0 font-inter"
      >
        <div className="border-b border-slate-200 pb-6 pt-4 text-center">
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Create Event
          </DialogTitle>
        </div>
        <CreateEventForm onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};
