// third-party
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

// @domains - events
import { type Event, type EventStatus } from "@domains/events/components/cards/EventCard";
import { eventImages } from "@domains/events/mock/mockHostingEvents";
import { mockHomeEvents } from "@domains/home/mock/mockHomeEvents";

type EventsState = {
    allEvents: Event[];
    updateRsvpStatus: (eventId: string, status: EventStatus) => void;
};

// Mock data generator for all events (from server)
const generateMockEvents = (): Event[] => {
    const types = [
        ["exhibition"],
        ["art-fair"],
        ["gallery-opening"],
        ["workshop"],
        ["panel-talk"],
        ["studio-visit"],
        ["museum-show"],
        ["exhibition", "art-fair"],
    ];

    const titles = [
        "Contemporary Art Fair in the Carrousel du Louvre, Paris",
        "International Contemporary Art Biennale Basel",
        "International Fine Art Cannes Biennale 2026",
        "Washington DC May 1-3, 2026",
        "ARTEXPO New York",
        "The Superfair, San Francisco",
        "Berlin Art Week 2026",
        "Venice Biennale Preview",
        "London Gallery Weekend",
        "Tokyo Art Fair",
        "Miami Art Basel",
        "Paris Photo Fair",
        "Amsterdam Art Week",
        "Barcelona Contemporary",
        "Seoul Art Exhibition",
    ];

    const locations = [
        "the Carrousel du Louvre, 99 Rue de Rivoli, Paris, France",
        "Hotel Victoria, Centralbahnplatz 3, Basel, Switzerland",
        "Juliana Hotel Cannes, 14 Av. de Madrid, 06400 Cannes, France",
        "Washington Convention Center, DC, USA",
        "New York's Pier 36, Manhattan's trendy Lower East Side, 36 South Street, New York, NY 10004, USA",
        "Fort Mason, San Francisco, CA, USA",
        "Berlin Exhibition Hall, Germany",
        "Venice Pavilion, Italy",
        "London Gallery District, UK",
        "Tokyo Metropolitan Museum, Japan",
    ];

    const events: Event[] = [];
    const now = new Date();

    // Generate 260 events to test pagination
    for (let i = 0; i < 260; i++) {
        const daysOffset = -20 + i * 2; // Mix of past, current, and future events
        const startDate = new Date(now);
        startDate.setDate(now.getDate() + daysOffset);
        startDate.setHours(21, 0, 0, 0);

        const endDate = new Date(startDate);
        endDate.setHours(23, 0, 0, 0);

        events.push({
            id: `event-${i + 1}`,
            title: titles[i % titles.length],
            location: locations[i % locations.length],
            startDateTime: startDate.toISOString(),
            endDateTime: endDate.toISOString(),
            timeZone: "America/Los_Angeles",
            types: types[i % types.length],
            visibility: i % 4 === 0 ? "private" : "public",
            attendees: Math.floor(Math.random() * 500) + 2,
            coverImageUrl: eventImages[i % eventImages.length],
            rsvpStatus: "rsvp", // Default RSVP status
        });
    }

    return events;
};

export const useEventsStore = create<EventsState>((set) => ({
    allEvents: [...generateMockEvents(), ...mockHomeEvents.map(e => ({ ...e, rsvpStatus: 'rsvp' as EventStatus }))],

    updateRsvpStatus: (eventId, status) => {
        set((state) => ({
            allEvents: state.allEvents.map((event) =>
                event.id === eventId ? { ...event, rsvpStatus: status } : event
            ),
        }));
    },
}));

// Selectors for components to use - use useShallow to prevent infinite loops
export const useYourEvents = () => useEventsStore(
    useShallow((state) => state.allEvents.filter((event) => event.rsvpStatus !== "rsvp"))
);

export const useDiscoverEvents = () => useEventsStore(
    useShallow((state) => state.allEvents)
);
