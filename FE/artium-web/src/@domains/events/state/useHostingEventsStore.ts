// third-party
import { create } from "zustand";

// @domains - events
import {
  type HostingEvent,
  eventImages,
} from "@domains/events/mock/mockHostingEvents";
import { type CreateEventFormValues } from "@domains/events/forms/CreateEventForm";
import { EVENT_TYPE_OPTIONS } from "@domains/events/constants/eventFormOptions";
import { type EventInvitation } from "@domains/events/types/invitation";
import { emailService } from "@domains/events/services/emailService";

type HostingEventsState = {
  events: HostingEvent[];
  addEvent: (values: CreateEventFormValues) => HostingEvent;
  deleteEvent: (id: string) => void;
  updateEvent?: (event: HostingEvent) => void;
  updateEventFromForm: (id: string, values: CreateEventFormValues) => HostingEvent | undefined;
  copyLink?: (eventId: string) => Promise<void>;
  invitations: EventInvitation[];
  sendInvitations: (eventId: string, recipientIds: string[]) => Promise<void>;
  getInvitationsForEvent: (eventId: string) => EventInvitation[];
};

const typeLabelMap = new Map<string, string>();
EVENT_TYPE_OPTIONS.forEach((opt) => typeLabelMap.set(opt.value, opt.label));

const makeGradientFromTitle = (title: string) => {
  const colors = [
    ["#0f172a", "#1e293b"],
    ["#0f172a", "#1d4ed8"],
    ["#0b3b5f", "#1f6feb"],
    ["#1f2937", "#111827"],
  ];
  const hash = [...title].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const pair = colors[hash % colors.length];
  return eventImages[hash % eventImages.length] ?? eventImages[0] ?? `data:image/svg+xml;charset=UTF-8,`;
};

const formatLocation = (values: CreateEventFormValues) => {
  if (values.locationType === "online") {
    return values.onlineUrl || "Online event";
  }
  const parts = [values.address, values.venueDetails].filter(Boolean);
  return parts.join(" · ") || "In-person event";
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
    set((state) => ({ events: state.events.filter((event) => event.id !== id) }));
  },
  updateEvent: (next) => {
    set((state) => ({
      events: state.events.map((event) => (event.id === next.id ? next : event)),
    }));
  },
  updateEventFromForm: (id, values) => {
    let updated: HostingEvent | undefined;
    set((state) => {
      const existing = state.events.find((e) => e.id === id);
      if (!existing) {
        return state;
      }
      const built = buildEventFromForm(values);
      updated = {
        ...existing,
        ...built,
        id: existing.id,
        attendees: existing.attendees,
        createdAt: existing.createdAt,
        coverImageUrl: values.coverImage ? built.coverImageUrl : existing.coverImageUrl,
        location: formatLocation(values),
      };
      return {
        events: state.events.map((event) => (event.id === id ? updated as HostingEvent : event)),
      };
    });
    return updated;
  },
  copyLink: async (_eventId: string) => {
    // placeholder: copy current URL; swap with real link when backend ready
    if (typeof navigator !== "undefined" && navigator?.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
    }
  },
  sendInvitations: async (eventId, recipientIds) => {
    // Use email service to send invitations (mock implementation)
    await emailService.sendInvitations(eventId, recipientIds);

    // Create invitation records
    const invitations: EventInvitation[] = recipientIds.map((recipientId) => ({
      id: `inv-${crypto.randomUUID?.() ?? Date.now()}-${recipientId}`,
      eventId,
      recipientId,
      status: "sent",
      sentAt: new Date().toISOString(),
    }));

    // Add to store
    set((state) => ({
      invitations: [...state.invitations, ...invitations],
    }));
  },
  getInvitationsForEvent: (eventId) => {
    return get().invitations.filter((inv) => inv.eventId === eventId);
  },
}));

export type { HostingEvent };
