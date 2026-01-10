export type HostingEventStatus = "going" | "maybe" | "notGoing" | "rsvp";

export type HostingEvent = {
  id: string;
  title: string;
  location: string;
  startTime: string;
  month: string;
  day: string;
  eventDate: string;
  createdAt: string;
  category: string;
  attendees: number;
  imageUrl?: string;
};

const createEventImage = (primary: string, secondary: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${primary}"/><stop offset="100%" stop-color="${secondary}"/></linearGradient></defs><rect width="960" height="540" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const eventImages = [
  createEventImage("#0f172a", "#334155"),
  createEventImage("#111827", "#1e293b"),
  createEventImage("#0f172a", "#1e40af"),
];

export const mockHostingEvents: HostingEvent[] = [
  {
    id: "host-001",
    title: "The Other Art Fair Los Angeles - 2026",
    location: "3021 Airport Avenue, Santa Monica, CA, USA",
    startTime: "Thu, 23:00",
    month: "Feb",
    day: "26",
    eventDate: "2026-02-26T23:00:00Z",
    createdAt: "2025-11-20T09:00:00Z",
    category: "Art Fair",
    attendees: 0,
    imageUrl: eventImages[0],
  },
  {
    id: "host-002",
    title: "Harlem Fine Art Show",
    location: "The Glasshouse, 660 12th Ave, New York, NY, USA",
    startTime: "Sat, 06:00",
    month: "Feb",
    day: "21",
    eventDate: "2026-02-21T06:00:00Z",
    createdAt: "2025-10-02T13:30:00Z",
    category: "Exhibition, Art Fair",
    attendees: 0,
    imageUrl: eventImages[1],
  },
  {
    id: "host-003",
    title: "The Superfair, Austin TX",
    location: "Fair Market Austin, 1100 E 5th St, Austin, TX 78702, USA",
    startTime: "Sat, 05:00",
    month: "Feb",
    day: "21",
    eventDate: "2026-02-21T05:00:00Z",
    createdAt: "2025-09-18T15:45:00Z",
    category: "Art Fair",
    attendees: 0,
    imageUrl: eventImages[2],
  },
];
