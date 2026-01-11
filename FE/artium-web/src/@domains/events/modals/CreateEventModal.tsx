// @domains - events
import {
  EventDialog,
  EventDialogContent,
  EventDialogTitle,
} from "@domains/events/modals/EventDialog";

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
    <EventDialog open={open} onOpenChange={onOpenChange}>
      <EventDialogContent className="max-h-[85vh] overflow-hidden font-inter">
        <div className="border-b border-slate-200 pb-5 pt-4 text-center">
          <EventDialogTitle className="text-3xl leading-tight">
            Create Event
          </EventDialogTitle>
        </div>
        <CreateEventForm onCancel={() => onOpenChange(false)} />
      </EventDialogContent>
    </EventDialog>
  );
};
