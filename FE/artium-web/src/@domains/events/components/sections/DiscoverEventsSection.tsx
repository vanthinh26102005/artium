// react
import { useMemo, useState } from "react";

// third-party
import { Search } from "lucide-react";

// @shared - components
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shared/components/ui/select";
import { cn } from "@shared/lib/utils";

// @domains - events
import { EventCard, type EventStatus } from "@domains/events/components/cards/EventCard";
import { useDiscoverEventsStore } from "@domains/events/state/useDiscoverEventsStore";
import { InviteEventModal } from "@domains/events/modals/InviteEventModal";
import { ShareEventModal } from "@domains/events/modals/ShareEventModal";
import { EventsPagination } from "@domains/events/components/ui/EventsPagination";
import {
  EVENT_STATUS_OPTIONS,
  type EventStatusValue,
} from "@domains/events/constants/eventFilterOptions";
import { EVENT_TYPE_OPTIONS } from "@domains/events/constants/eventFormOptions";
import {
  EVENTS_HOSTING_SORT_OPTIONS,
  type EventsHostingSortValue,
} from "@domains/events/constants/hostingSortOptions";

const DEFAULT_STATUS_FILTER: EventStatusValue = "all";
const DEFAULT_DATE_SORT: EventsHostingSortValue = "eventDateNewest";
const DEFAULT_ITEMS_PER_PAGE = 12;

export const DiscoverEventsSection = () => {
  // -- state --
  const [statusFilter, setStatusFilter] = useState<EventStatusValue>(DEFAULT_STATUS_FILTER);
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("all");
  const [dateSortFilter, setDateSortFilter] = useState<EventsHostingSortValue>(DEFAULT_DATE_SORT);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteModalEvent, setInviteModalEvent] = useState<any>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareModalEvent, setShareModalEvent] = useState<any>(null);
  const [toast, setToast] = useState<{ message: string; variant: "success" | "error" } | null>(null);

  const events = useDiscoverEventsStore((state) => state.events);
  const updateRsvpStatus = useDiscoverEventsStore((state) => state.updateRsvpStatus);

  // -- derived --
  const filteredAndSortedEvents = useMemo(() => {
    const now = new Date();
    let filtered = [...events];

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((event) => {
        const eventStart = new Date(event.startDateTime);
        const eventEnd = new Date(event.endDateTime);

        if (statusFilter === "upcoming") {
          return eventStart > now;
        } else if (statusFilter === "ongoing") {
          return eventStart <= now && eventEnd >= now;
        } else if (statusFilter === "past") {
          return eventEnd < now;
        }
        return true;
      });
    }

    // Filter by event type
    if (eventTypeFilter !== "all") {
      filtered = filtered.filter((event) =>
        event.types.includes(eventTypeFilter)
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((event) =>
        event.title.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query)
      );
    }

    // Sort by date and other criteria
    filtered.sort((a, b) => {
      const dateA = new Date(a.startDateTime).getTime();
      const dateB = new Date(b.startDateTime).getTime();

      switch (dateSortFilter) {
        case "eventDateNewest":
          return dateB - dateA;
        case "eventDateOldest":
          return dateA - dateB;
        case "titleAsc":
          return a.title.localeCompare(b.title, "en", { sensitivity: "base" });
        case "titleDesc":
          return b.title.localeCompare(a.title, "en", { sensitivity: "base" });
        default:
          return dateB - dateA;
      }
    });

    return filtered;
  }, [events, statusFilter, eventTypeFilter, searchQuery, dateSortFilter]);

  const totalPages = Math.ceil(filteredAndSortedEvents.length / itemsPerPage);
  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedEvents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedEvents, currentPage, itemsPerPage]);

  // -- handlers --
  const handleRsvpChange = (eventId: string, status: EventStatus) => {
    updateRsvpStatus(eventId, status);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };

  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  // -- render --
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 font-inter">
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-900">
            Discover events
          </h2>
        </div>

        {/* Filters Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2">
          {/* Filters Group */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value as EventStatusValue);
                handleFilterChange();
              }}
            >
              <SelectTrigger
                aria-label="Filter by status"
                className="h-10 w-full cursor-pointer rounded-full border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-900 shadow-none transition hover:border-slate-300 hover:bg-slate-50 focus:border focus:border-slate-200 focus-visible:border focus-visible:border-slate-200 focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 sm:w-fit"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-200 bg-white font-inter text-slate-900 shadow-lg">
                {EVENT_STATUS_OPTIONS.map((option) => (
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

            {/* Event Type Filter */}
            <Select
              value={eventTypeFilter}
              onValueChange={(value) => {
                setEventTypeFilter(value);
                handleFilterChange();
              }}
            >
              <SelectTrigger
                aria-label="Filter by event type"
                className="h-10 w-full cursor-pointer rounded-full border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-900 shadow-none transition hover:border-slate-300 hover:bg-slate-50 focus:border focus:border-slate-200 focus-visible:border focus-visible:border-slate-200 focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 sm:w-fit"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-200 bg-white font-inter text-slate-900 shadow-lg">
                <SelectItem
                  value="all"
                  className="text-[13px] font-medium text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                >
                  Event Type
                </SelectItem>
                {EVENT_TYPE_OPTIONS.map((option) => (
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

            {/* Date Sort Filter */}
            <Select
              value={dateSortFilter}
              onValueChange={(value) => {
                setDateSortFilter(value as EventsHostingSortValue);
                handleFilterChange();
              }}
            >
              <SelectTrigger
                aria-label="Sort by date"
                className="h-10 w-full cursor-pointer rounded-full border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-900 shadow-none transition hover:border-slate-300 hover:bg-slate-50 focus:border focus:border-slate-200 focus-visible:border focus-visible:border-slate-200 focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 sm:w-fit"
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

          {/* Search Input */}
          <div className="relative w-full sm:ml-auto sm:min-w-[160px] sm:max-w-[400px] sm:flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, location, artist or gallery name"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleFilterChange();
              }}
              className="h-11 w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
            />
          </div>
        </div>
      </div>

      {toast ? (
        <div
          className={cn(
            "pointer-events-none fixed left-1/2 top-6 z-[240] -translate-x-1/2 rounded-lg border px-4 py-2 text-sm font-semibold shadow-[0_4px_12px_rgba(0,0,0,0.15)]",
            toast.variant === "success"
              ? "border-green-200 bg-white text-green-700"
              : "border-rose-200 bg-white text-rose-700",
          )}
        >
          {toast.message}
        </div>
      ) : null}

      {/* Events Grid */}
      {paginatedEvents.length > 0 ? (
        <>
          <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {paginatedEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onRsvpChange={handleRsvpChange}
                onInvite={(event) => {
                  setInviteModalEvent(event);
                  setInviteModalOpen(true);
                }}
                onShare={(event) => {
                  setShareModalEvent(event);
                  setShareModalOpen(true);
                }}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6">
              <EventsPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={itemsPerPage}
                totalItems={filteredAndSortedEvents.length}
                onItemsPerPageChange={handleItemsPerPageChange}
              />
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center">
          <h3 className="text-lg font-semibold text-slate-900">
            No events found
          </h3>
          <p className="max-w-[720px] text-sm text-slate-600">
            Try adjusting your filters or search query to find more events.
          </p>
        </div>
      )}

      {inviteModalEvent && (
        <InviteEventModal
          open={inviteModalOpen}
          onOpenChange={setInviteModalOpen}
          event={inviteModalEvent}
          onInviteSuccess={(recipientIds) => {
            setToast({
              message: `Invitations sent to ${recipientIds.length} ${recipientIds.length === 1 ? "person" : "people"}`,
              variant: "success",
            });
            window.setTimeout(() => setToast(null), 3000);
          }}
        />
      )}

      {shareModalEvent && (
        <ShareEventModal
          open={shareModalOpen}
          onOpenChange={setShareModalOpen}
          event={shareModalEvent}
        />
      )}
    </section>
  );
};
