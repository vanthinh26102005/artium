// react
import { useMemo, useState } from "react";

// third-party
import { Plus } from "lucide-react";

// @shared - components
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shared/components/ui/select";

// @domains - events
import { HostingEventCard } from "@domains/events/components/cards/HostingEventCard";
import { CreateEventModal } from "@domains/events/modals/CreateEventModal";
import {
  EVENTS_HOSTING_SORT_OPTIONS,
  type EventsHostingSortValue,
} from "@domains/events/constants/hostingSortOptions";
import {
  type HostingEvent,
  type HostingEventStatus,
} from "@domains/events/mock/mockHostingEvents";

const DEFAULT_SORT_VALUE: EventsHostingSortValue =
  EVENTS_HOSTING_SORT_OPTIONS[0].value;

const buildInitialStatuses = (events: HostingEvent[]) =>
  events.reduce<Record<string, HostingEventStatus>>((acc, event) => {
    acc[event.id] = "rsvp";
    return acc;
  }, {});

export const EventsHostingSection = () => {
  // -- state --
  const [sortValue, setSortValue] = useState<EventsHostingSortValue>(
    DEFAULT_SORT_VALUE,
  );
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const hostingEvents = useMemo<HostingEvent[]>(() => [], []);
  const [statusById, setStatusById] = useState(() =>
    buildInitialStatuses(hostingEvents),
  );

  // -- derived --
  const sortedEvents = useMemo(() => {
    const nextEvents = [...hostingEvents];

    switch (sortValue) {
      case "eventDateNewest":
        return nextEvents.sort(
          (a, b) => Date.parse(b.eventDate) - Date.parse(a.eventDate),
        );
      case "eventDateOldest":
        return nextEvents.sort(
          (a, b) => Date.parse(a.eventDate) - Date.parse(b.eventDate),
        );
      case "createdDateNewest":
        return nextEvents.sort(
          (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
        );
      case "createdDateOldest":
        return nextEvents.sort(
          (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
        );
      case "titleAsc":
        return nextEvents.sort((a, b) =>
          a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
        );
      case "titleDesc":
        return nextEvents.sort((a, b) =>
          b.title.localeCompare(a.title, "en", { sensitivity: "base" }),
        );
      default:
        return nextEvents;
    }
  }, [hostingEvents, sortValue]);

  const hasEvents = sortedEvents.length > 0;

  // -- handlers --
  const handleStatusChange = (
    eventId: string,
    nextStatus: HostingEventStatus,
  ) => {
    setStatusById((prev) => ({
      ...prev,
      [eventId]: nextStatus,
    }));
  };

  // -- render --
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 font-inter">
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Events You&apos;re Hosting
        </h2>

        <div className="w-fit">
          <Select
            value={sortValue}
            onValueChange={(value) =>
              setSortValue(value as EventsHostingSortValue)
            }
          >
            <SelectTrigger
              aria-label="Sort events"
              className="h-10 cursor-pointer rounded-full border border-slate-200 bg-white px-4 text-[14px] font-semibold text-slate-900 shadow-none transition hover:border-slate-300 hover:bg-slate-50 focus:border focus:border-slate-200 focus-visible:border focus-visible:border-slate-200 focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-200 bg-white font-inter text-slate-900 shadow-lg">
              {EVENTS_HOSTING_SORT_OPTIONS.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="text-[13px] font-medium text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasEvents ? (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {sortedEvents.map((event) => (
            <HostingEventCard
              key={event.id}
              event={event}
              status={statusById[event.id] ?? "rsvp"}
              onStatusChange={(nextStatus) =>
                handleStatusChange(event.id, nextStatus)
              }
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center">
          <h3 className="text-lg font-semibold text-slate-900">
            No events yet
          </h3>
          <p className="max-w-[720px] text-sm text-slate-600">
            Create and manage upcoming exhibitions, openings, or art-related
            events.
          </p>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-6 inline-flex h-[43px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[26px] border border-blue-500 bg-white px-[24px] py-2 text-[14px] font-medium text-blue-600 transition-colors hover:bg-blue-50"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
              <Plus className="h-4 w-4" />
            </span>
            Create event
          </button>
        </div>
      )}

      <CreateEventModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
      />
    </section>
  );
};
