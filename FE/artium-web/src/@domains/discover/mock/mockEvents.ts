export type EventStatus = "going" | "maybe" | "notGoing" | "rsvp" | "hosting";

export interface DiscoverEvent {
  id: string;
  title: string;
  location: string;
  startTime: string;
  month: string;
  day: string;
  status: EventStatus;
  attendees?: number;
  imageUrl?: string;
}

const createEventImage = (primary: string, secondary: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${primary}"/><stop offset="100%" stop-color="${secondary}"/></linearGradient></defs><rect width="960" height="540" fill="url(#g)"/><rect x="40" y="40" width="240" height="120" rx="18" fill="rgba(255,255,255,0.45)"/></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const eventImages = [
  createEventImage("#e9f0fb", "#f8fafc"),
  createEventImage("#f0f5ff", "#eef2ff"),
  createEventImage("#f2f7f5", "#f8fafc"),
  createEventImage("#f8f1f3", "#fdf2f8"),
  createEventImage("#eef7f7", "#f8fafc"),
  createEventImage("#f4f1fb", "#f8fafc"),
];

export const mockEvents: DiscoverEvent[] = [
  {
    id: "ev-001",
    title: "Contemporary Art Fair at the River Hall",
    location: "99 Rue de Rivoli, Paris, France",
    startTime: "Fri, 21:00",
    month: "Oct",
    day: "23",
    status: "rsvp",
    attendees: 2,
    imageUrl: eventImages[0],
  },
  {
    id: "ev-002",
    title: "International Contemporary Art Biennale Basel",
    location: "Centralbahnplatz 3, Basel, Switzerland",
    startTime: "Fri, 21:00",
    month: "Jun",
    day: "19",
    status: "going",
    attendees: 2,
    imageUrl: eventImages[1],
  },
  {
    id: "ev-003",
    title: "International Fine Art Cannes Biennale 2026",
    location: "14 Av. de Madrid, Cannes, France",
    startTime: "Fri, 21:00",
    month: "May",
    day: "15",
    status: "rsvp",
    attendees: 1,
    imageUrl: eventImages[2],
  },
  {
    id: "ev-004",
    title: "ARTEXPO New York",
    location: "Pier 36, New York, NY 10004",
    startTime: "Thu, 23:00",
    month: "Apr",
    day: "9",
    status: "going",
    attendees: 2,
    imageUrl: eventImages[3],
  },
  {
    id: "ev-005",
    title: "Studio Walkthrough: Materials and Memory",
    location: "Downtown Arts District, Los Angeles, CA",
    startTime: "Sat, 18:00",
    month: "Sep",
    day: "7",
    status: "notGoing",
    attendees: 3,
    imageUrl: eventImages[4],
  },
  {
    id: "ev-006",
    title: "Open House: Sculptural Light Installations",
    location: "SoHo Gallery Row, New York, NY",
    startTime: "Sun, 16:00",
    month: "Aug",
    day: "28",
    status: "rsvp",
    attendees: 5,
    imageUrl: eventImages[5],
  },
  {
    id: "ev-007",
    title: "Collectors Salon: New Abstract Works",
    location: "West Loop, Chicago, IL",
    startTime: "Wed, 19:30",
    month: "Jul",
    day: "12",
    status: "going",
    attendees: 4,
    imageUrl: eventImages[0],
  },
  {
    id: "ev-008",
    title: "Artist Talk: The Future of Digital Craft",
    location: "Market Street, San Francisco, CA",
    startTime: "Tue, 20:00",
    month: "Nov",
    day: "4",
    status: "rsvp",
    imageUrl: eventImages[1],
  },
  {
    id: "ev-009",
    title: "Community Mural Launch",
    location: "Old Town Plaza, Albuquerque, NM",
    startTime: "Sat, 11:00",
    month: "Mar",
    day: "2",
    status: "going",
    attendees: 12,
    imageUrl: eventImages[2],
  },
  {
    id: "ev-010",
    title: "Evening with Curators: Emerging Voices",
    location: "Arts District, Dallas, TX",
    startTime: "Thu, 19:00",
    month: "Jan",
    day: "18",
    status: "maybe",
    imageUrl: eventImages[3],
  },
  {
    id: "ev-011",
    title: "Textile Biennial Preview",
    location: "Design District, Miami, FL",
    startTime: "Fri, 20:30",
    month: "Dec",
    day: "6",
    status: "notGoing",
    attendees: 7,
    imageUrl: eventImages[4],
  },
  {
    id: "ev-012",
    title: "Printmakers Collective Pop-up",
    location: "Pearl District, Portland, OR",
    startTime: "Sat, 14:00",
    month: "Feb",
    day: "22",
    status: "rsvp",
    attendees: 9,
    imageUrl: eventImages[5],
  },
  {
    id: "ev-013",
    title: "Spring Collection Preview",
    location: "My Studio, Brooklyn, NY",
    startTime: "Sat, 19:00",
    month: "May",
    day: "12",
    status: "hosting",
    attendees: 45,
    imageUrl: eventImages[0],
  },
  {
    id: "ev-014",
    title: "Charity Art Auction",
    location: "Community Center, Austin, TX",
    startTime: "Sun, 14:00",
    month: "Jun",
    day: "05",
    status: "hosting",
    attendees: 120,
    imageUrl: eventImages[2],
  },
  {
    id: "ev-015",
    title: "Oil Painting Masterclass",
    location: "Art Hub, San Francisco, CA",
    startTime: "Wed, 18:00",
    month: "Jul",
    day: "20",
    status: "hosting",
    attendees: 15,
    imageUrl: eventImages[4],
  },
];
