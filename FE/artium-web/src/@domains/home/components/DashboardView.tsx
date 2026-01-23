import { EditorialDiscoverBanner } from '@domains/editorial/components/EditorialDiscoverBanner'
import { EDITORIAL_ITEMS } from '@domains/editorial/data/editorials'
import { EventCard, Event, EventStatus } from '@domains/events/components/cards/EventCard'
import { InviteEventModal } from '@domains/events/modals/InviteEventModal'
import { ShareEventModal } from '@domains/events/modals/ShareEventModal'
import { ChevronRight } from 'lucide-react'
import { useRouter } from 'next/router'
import { useState } from 'react'

// --- Mock Data ---

// Multiple event images for variety
const MOCK_EVENT_IMAGES = [
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=600&h=400',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600&h=400',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=600&h=400',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=600&h=400',
    'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=600&h=400',
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&q=80&w=600&h=400',
    'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&q=80&w=600&h=400',
    'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=600&h=400',
]

// Mock avatar images
const MOCK_AVATARS = [
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100&h=100',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100&h=100',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100&h=100',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100&h=100',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100&h=100',
]

// Use real items for Editorials with avatar
const EDITORIALS = EDITORIAL_ITEMS.slice(0, 10).map((item, index) => ({
    id: item.id,
    title: item.title,
    author: item.author,
    date: item.publishedAt,
    readTime: item.readTime,
    category: item.category,
    imageUrl: item.imageUrl,
    avatarUrl: MOCK_AVATARS[index % MOCK_AVATARS.length],
}))

// Event data formatted for EventCard component
const EVENTS: Event[] = [
    {
        id: 'event-1',
        title: 'ARTEXPO New York',
        location: 'New York',
        startDateTime: '2025-04-09T22:00:00',
        endDateTime: '2025-04-09T23:00:00',
        timeZone: 'America/New_York',
        types: ['art-fair'],
        visibility: 'public',
        attendees: 3,
        coverImageUrl: MOCK_EVENT_IMAGES[0],
        rsvpStatus: 'rsvp',
    },
    {
        id: 'event-2',
        title: 'Art Basel Miami Beach',
        location: 'Miami',
        startDateTime: '2025-12-06T18:00:00',
        endDateTime: '2025-12-06T22:00:00',
        timeZone: 'America/New_York',
        types: ['art-fair'],
        visibility: 'public',
        attendees: 12,
        coverImageUrl: MOCK_EVENT_IMAGES[1],
        rsvpStatus: 'rsvp',
    },
    {
        id: 'event-3',
        title: 'Frieze London',
        location: 'London',
        startDateTime: '2025-10-11T10:00:00',
        endDateTime: '2025-10-11T18:00:00',
        timeZone: 'Europe/London',
        types: ['art-fair'],
        visibility: 'public',
        attendees: 8,
        coverImageUrl: MOCK_EVENT_IMAGES[2],
        rsvpStatus: 'rsvp',
    },
    {
        id: 'event-4',
        title: 'The Armory Show',
        location: 'New York',
        startDateTime: '2025-09-05T12:00:00',
        endDateTime: '2025-09-05T20:00:00',
        timeZone: 'America/New_York',
        types: ['art-fair'],
        visibility: 'public',
        attendees: 5,
        coverImageUrl: MOCK_EVENT_IMAGES[3],
        rsvpStatus: 'rsvp',
    },
    {
        id: 'event-5',
        title: 'Art Paris',
        location: 'Paris',
        startDateTime: '2025-04-03T14:00:00',
        endDateTime: '2025-04-03T22:00:00',
        timeZone: 'Europe/Paris',
        types: ['art-fair'],
        visibility: 'public',
        attendees: 7,
        coverImageUrl: MOCK_EVENT_IMAGES[4],
        rsvpStatus: 'rsvp',
    },
    {
        id: 'event-6',
        title: 'TEFAF Maastricht',
        location: 'Maastricht',
        startDateTime: '2025-03-09T11:00:00',
        endDateTime: '2025-03-09T19:00:00',
        timeZone: 'Europe/Amsterdam',
        types: ['art-fair'],
        visibility: 'private',
        attendees: 4,
        coverImageUrl: MOCK_EVENT_IMAGES[5],
        rsvpStatus: 'rsvp',
    },
    {
        id: 'event-7',
        title: 'Documenta',
        location: 'Kassel',
        startDateTime: '2025-06-18T09:00:00',
        endDateTime: '2025-06-18T18:00:00',
        timeZone: 'Europe/Berlin',
        types: ['exhibition'],
        visibility: 'public',
        attendees: 15,
        coverImageUrl: MOCK_EVENT_IMAGES[6],
        rsvpStatus: 'rsvp',
    },
    {
        id: 'event-8',
        title: 'Venice Biennale',
        location: 'Venice',
        startDateTime: '2025-04-20T10:00:00',
        endDateTime: '2025-04-20T19:00:00',
        timeZone: 'Europe/Rome',
        types: ['exhibition'],
        visibility: 'public',
        attendees: 20,
        coverImageUrl: MOCK_EVENT_IMAGES[7],
        rsvpStatus: 'rsvp',
    },
]

const NEW_ARTWORKS = Array(12)
    .fill(null)
    .map((_, i) => {
        const baseItems = [
            {
                image:
                    'https://images.unsplash.com/photo-1579783902614-a3fb392796a5?auto=format&fit=crop&q=80&w=600&h=800',
                title: 'Indigo Drift',
                artist: 'Misha Cittadini',
                price: '$4,200',
            },
            {
                image:
                    'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=600&h=800',
                title: 'The Wave',
                artist: 'Misha Cittadini',
                price: '$4,200',
            },
            {
                image:
                    'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=600&h=800',
                title: 'Soft Horizon I',
                artist: 'Misha Cittadini',
                price: '$880',
            },
            {
                image:
                    'https://images.unsplash.com/photo-1515405295579-ba7b454989d3?auto=format&fit=crop&q=80&w=600&h=800',
                title: 'Soft Horizon II',
                artist: 'Misha Cittadini',
                price: '$880',
            },
            {
                image:
                    'https://images.unsplash.com/photo-1569172131633-cf85ea14418d?auto=format&fit=crop&q=80&w=600&h=800',
                title: 'Soon Comes Night',
                artist: 'Misha Cittadini',
                price: '$5,000',
            },
        ]
        return { ...baseItems[i % 5], id: i }
    })

// --- Components ---

interface EditorialCardProps {
    id: string
    title: string
    author: string
    date: string
    readTime: string
    category: string
    imageUrl: string
    avatarUrl: string
}

const EditorialCard = ({
    id,
    title,
    author,
    date,
    readTime,
    category,
    imageUrl,
    avatarUrl,
}: EditorialCardProps) => {
    const router = useRouter()
    return (
        <div
            className="group w-[300px] shrink-0 cursor-pointer md:w-[350px]"
            onClick={() => router.push(`/editorial/${id}`)}
        >
            <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-xl">
                <img
                    src={imageUrl}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </div>
            <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-500">{category}</span>
                <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-600">
                    {title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                    <img
                        src={avatarUrl}
                        alt={author}
                        className="h-4 w-4 rounded-full object-cover"
                    />
                    <span>{author}</span>
                    <span>•</span>
                    <span>{date}</span>
                    <span>•</span>
                    <span>{readTime}</span>
                </div>
            </div>
        </div>
    )
}


const ArtworkCard = ({ item }: { item: (typeof NEW_ARTWORKS)[0] }) => (
    <div className="group w-[240px] flex-shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-white p-3 transition-shadow hover:shadow-md md:w-[280px]">
        <div className="relative mb-3 aspect-square overflow-hidden rounded-lg bg-slate-100">
            <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
        </div>
        <div className="space-y-3">
            <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-full bg-slate-200"></div>
                <span className="truncate text-xs font-semibold text-slate-900">{item.artist}</span>
                <svg className="h-3 w-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                    <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                    />
                </svg>
            </div>
            <h3 className="line-clamp-1 text-sm font-bold text-slate-900">{item.title}</h3>
            <div className="flex items-center">
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-900">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span>
                    {item.price}
                </span>
            </div>
        </div>
    </div>
)

const DiscoverBanner = () => (
    <div className="flex min-h-[300px] w-full flex-col overflow-hidden bg-slate-50 lg:flex-row">
        <div className="flex flex-1 flex-col justify-center p-12 lg:max-w-md">
            <h2 className="mb-6 text-3xl font-bold text-slate-900">
                Discover Art Tailored to Your Taste
            </h2>
            <div>
                <button className="cursor-pointer rounded-full bg-blue-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-blue-700">
                    Browse
                </button>
            </div>
        </div>
        <div className="grid flex-1 grid-cols-5 gap-0 overflow-hidden opacity-90">
            {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="relative h-full w-full">
                    <img
                        src={`https://images.unsplash.com/photo-${i === 1
                            ? '1547826039-bfc35e0f1ea8'
                            : i === 2
                                ? '1579783902614-a3fb392796a5'
                                : i === 3
                                    ? '1549490349-8643362247b5'
                                    : i === 4
                                        ? '1541963463532-d68292c34b19'
                                        : '1569172131633-cf85ea14418d'
                            }?auto=format&fit=crop&q=80&w=400&h=800`}
                        alt="Art"
                        className="h-full w-full object-cover"
                    />
                </div>
            ))}
        </div>
    </div>
)

export const DashboardView = () => {
    const router = useRouter()
    // State to manage events with RSVP status updates
    const [events, setEvents] = useState<Event[]>(EVENTS)
    // State for modals
    const [inviteModalOpen, setInviteModalOpen] = useState(false)
    const [inviteModalEvent, setInviteModalEvent] = useState<Event | null>(null)
    const [shareModalOpen, setShareModalOpen] = useState(false)
    const [shareModalEvent, setShareModalEvent] = useState<Event | null>(null)

    const navigateToSection = (section: string) => {
        router.push({
            pathname: '/homepage/[section]',
            query: { section },
        })
    }

    const handleRsvpChange = (eventId: string, status: EventStatus) => {
        setEvents(prev => prev.map(event =>
            event.id === eventId
                ? { ...event, rsvpStatus: status }
                : event
        ))
    }

    const handleInvite = (event: Event) => {
        setInviteModalEvent(event)
        setInviteModalOpen(true)
    }

    const handleShare = (event: Event) => {
        setShareModalEvent(event)
        setShareModalOpen(true)
    }

    return (
        <div className="w-full space-y-12 py-8">
            <style jsx global>{`
        /* Hide scrollbar for Chrome, Safari and Opera */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        /* Hide scrollbar for IE, Edge and Firefox */
        .no-scrollbar {
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
      `}</style>

            <div className="space-y-12">
                {/* Weekly Editorial */}
                <section>
                    <div
                        className="group mb-6 flex cursor-pointer items-center gap-2 pr-6"
                        onClick={() => navigateToSection('editorials')}
                    >
                        <h2 className="text-2xl font-bold text-slate-900">Weekly Editorial For You</h2>
                        <ChevronRight className="h-6 w-6 text-slate-400 transition-colors group-hover:text-slate-900" />
                    </div>
                    <div className="no-scrollbar -mr-6 flex gap-6 overflow-x-auto pb-4 pr-6">
                        {EDITORIALS.map((item) => (
                            <EditorialCard key={item.id} {...item} />
                        ))}
                    </div>
                </section>

                {/* Upcoming Events */}
                <section className="overflow-visible">
                    <div
                        className="group mb-6 flex cursor-pointer items-center gap-2 pr-6"
                        onClick={() => navigateToSection('events')}
                    >
                        <h2 className="text-2xl font-bold text-slate-900">Upcoming Events</h2>
                        <ChevronRight className="h-6 w-6 text-slate-400 transition-colors group-hover:text-slate-900" />
                    </div>
                    <div className="no-scrollbar -mr-6 flex gap-6 overflow-x-auto overflow-y-visible pb-[200px] pr-6 -mb-[180px]">
                        {events.map((event) => (
                            <div key={event.id} className="w-[300px] shrink-0 md:w-[380px]">
                                <EventCard
                                    event={event}
                                    onRsvpChange={handleRsvpChange}
                                    onInvite={handleInvite}
                                    onShare={handleShare}
                                />
                            </div>
                        ))}
                    </div>
                </section>

                {/* New Artworks */}
                <section>
                    <div
                        className="group mb-6 flex cursor-pointer items-center gap-2 pr-6"
                        onClick={() => navigateToSection('new-artworks')}
                    >
                        <h2 className="text-2xl font-bold text-slate-900">
                            New Artworks From Users You Follow
                        </h2>
                        <ChevronRight className="h-6 w-6 text-slate-400 transition-colors group-hover:text-slate-900" />
                    </div>
                    <div className="no-scrollbar -mr-6 flex gap-6 overflow-x-auto pb-4 pr-6">
                        {NEW_ARTWORKS.map((artwork) => (
                            <ArtworkCard key={artwork.id} item={artwork} />
                        ))}
                    </div>
                </section>
            </div>

            {/* Discover Banner */}
            <EditorialDiscoverBanner />

            {/* Invite Event Modal */}
            {inviteModalEvent && (
                <InviteEventModal
                    open={inviteModalOpen}
                    onOpenChange={setInviteModalOpen}
                    event={inviteModalEvent}
                    onInviteSuccess={(recipientIds) => {
                        console.log(`Invitations sent to ${recipientIds.length} people`)
                    }}
                />
            )}

            {/* Share Event Modal */}
            {shareModalEvent && (
                <ShareEventModal
                    open={shareModalOpen}
                    onOpenChange={setShareModalOpen}
                    event={shareModalEvent}
                />
            )}
        </div>
    )
}
