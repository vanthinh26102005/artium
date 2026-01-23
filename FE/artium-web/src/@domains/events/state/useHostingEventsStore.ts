// third-party
import { create } from "zustand";

// @domains - events
import { type CreateEventFormValues } from "@domains/events/forms/CreateEventForm";
import {
  eventImages,
  type HostingEvent,
} from "@domains/events/mock/mockHostingEvents";
import { emailService } from "@domains/events/services/emailService";
import { type EventInvitation } from "@domains/events/types/invitation";

type HostingEventsState = {
  events: HostingEvent[];
  invitations: EventInvitation[];
  addEvent: (values: CreateEventFormValues) => HostingEvent;
  deleteEvent: (id: string) => void;
  updateEvent: (event: HostingEvent) => void;
  updateEventFromForm: (
    id: string,
    values: CreateEventFormValues,
  ) => HostingEvent | undefined;
  copyLink: (eventId: string) => Promise<void>;
  sendInvitations: (eventId: string, recipientIds: string[]) => Promise<void>;
  getInvitationsForEvent: (eventId: string) => EventInvitation[];
};

const makeGradientFromTitle = (title: string) => {
  const hash = [...title].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return (
    eventImages[hash % eventImages.length] ??
    eventImages[0] ??
    "data:image/svg+xml;charset=UTF-8,"
  );
};

const formatLocation = (values: CreateEventFormValues) => {
  if (values.locationType === "online") {
    return values.onlineUrl || "Online event";
  }
  const parts = [values.address, values.venueDetails].filter(Boolean);
  return parts.join(" - ") || "In-person event";
};

const toISO = (value: string) => {
  const date = new Date(value);
  return date.toISOString();
};

const buildEventFromForm = (values: CreateEventFormValues): HostingEvent => {
  const startISO = toISO(values.startDateTime);
  const endISO = toISO(values.endDateTime);
  const coverImageUrl = values.coverImage
    ? URL.createObjectURL(values.coverImage)
    : makeGradientFromTitle(values.title);

  return {
    id: `host-${crypto.randomUUID?.() ?? Date.now()}`,
    title: values.title || "Untitled event",
    location: formatLocation(values),
    locationType: values.locationType,
    address: values.address,
    venueDetails: values.venueDetails,
    onlineUrl: values.onlineUrl,
    startDateTime: startISO,
    endDateTime: endISO,
    timeZone: values.timeZone,
    types: values.types,
    visibility: values.visibility,
    description: values.description,
    attendees: 0,
    coverImageUrl,
    createdAt: new Date().toISOString(),
  };
};

export const useHostingEventsStore = create<HostingEventsState>((set, get) => ({
  events: [],
  invitations: [],
  addEvent: (values) => {
    const event = buildEventFromForm(values);
    set((state) => ({ events: [event, ...state.events] }));
    return event;
  },
  deleteEvent: (id) => {
    set((state) => ({
      events: state.events.filter((event) => event.id !== id),
    }));
  },
  updateEvent: (next) => {
    set((state) => ({
      events: state.events.map((event) =>
        event.id === next.id ? next : event,
      ),
    }));
  },
  updateEventFromForm: (id, values) => {
    let updated: HostingEvent | undefined;
    set((state) => {
      const existingIndex = state.events.findIndex(
        (event) => event.id === id,
      );
      if (existingIndex === -1) {
        return state;
      }

      const existing = state.events[existingIndex];
      const built = buildEventFromForm(values);
      updated = {
        ...existing,
        ...built,
        id: existing.id,
        attendees: existing.attendees,
        createdAt: existing.createdAt,
        coverImageUrl: values.coverImage
          ? built.coverImageUrl
          : existing.coverImageUrl,
        location: formatLocation(values),
      };

      const nextEvents = [...state.events];
      nextEvents[existingIndex] = updated;
      return { events: nextEvents };
    });
    return updated;
  },
  copyLink: async (eventId: string) => {
    if (typeof window === "undefined" || !navigator?.clipboard) {
      return;
    }
    const origin = window.location.origin && window.location.origin !== "null"
      ? window.location.origin
      : "";
    const urlToCopy = origin ? `${origin}/event/${eventId}` : window.location.href;
    await navigator.clipboard.writeText(urlToCopy);
  },
  sendInvitations: async (eventId, recipientIds) => {
    await emailService.sendInvitations(eventId, recipientIds);

    const invitations: EventInvitation[] = recipientIds.map(
      (recipientId) => ({
        id: `inv-${crypto.randomUUID?.() ?? Date.now()}-${recipientId}`,
        eventId,
        recipientId,
        status: "sent",
        sentAt: new Date().toISOString(),
      }),
    );

    set((state) => ({
      invitations: [...state.invitations, ...invitations],
    }));
  },
  getInvitationsForEvent: (eventId) => {
    return get().invitations.filter((invitation) => invitation.eventId === eventId);
  },
}));

export type { HostingEvent };
