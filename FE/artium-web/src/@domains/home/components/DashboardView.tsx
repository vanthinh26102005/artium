import { EditorialDiscoverBanner } from '@domains/editorial/components/EditorialDiscoverBanner'
import { EDITORIAL_ITEMS } from '@domains/editorial/data/editorials'
import { ChevronDown, ChevronRight, Mail, Share2 } from 'lucide-react'
import { useRouter } from 'next/router'

// --- Mock Data ---

// Keep MOCK_IMG_EVENT for Events as they are not yet integrated with real data
const MOCK_IMG_EVENT =
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=600&h=400'

// Use real items for Editorials
const EDITORIALS = EDITORIAL_ITEMS.slice(0, 10).map((item) => ({
    id: item.id,
    title: item.title,
    author: item.author,
    date: item.publishedAt,
    readTime: item.readTime,
    category: item.category,
    imageUrl: item.imageUrl,
}))

const EVENTS = Array(10)
    .fill(null)
    .map((_, i) => ({
        id: i,
        isComingSoon: i % 3 === 2, // Every 3rd item is "Coming Soon"
    }))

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
}

const EditorialCard = ({
    id,
    title,
    author,
    date,
    readTime,
    category,
    imageUrl,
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
                    <div className="h-4 w-4 rounded-full bg-slate-200"></div>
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

const EventCard = ({ isComingSoon }: { isComingSoon?: boolean }) => {
    if (isComingSoon) {
        return (
            <article className="w-[300px] shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_16px_rgba(15,23,42,0.08)] md:w-[380px]">
                {/* cover */}
                <div className="relative overflow-hidden rounded-t-2xl">
                    <div className="flex aspect-video w-full items-center justify-center bg-black">
                        <span className="origin-center -rotate-90 text-4xl font-bold tracking-widest text-white opacity-20">
                            COMING
                        </span>
                        <span className="origin-center rotate-90 text-4xl font-bold tracking-widest text-white opacity-20">
                            SOON
                        </span>
                    </div>
                    {/* date badge */}
                    <div className="absolute right-4 top-4 flex flex-col items-center rounded-xl border border-slate-200 bg-white px-2 py-1 shadow-sm">
                        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                            Apr
                        </span>
                        <span className="text-lg font-semibold text-slate-900">3</span>
                    </div>
                </div>

                {/* details */}
                <div className="space-y-3 px-4 pb-4 pt-3">
                    {/* meta */}
                    <div className="text-xs text-slate-500">Auxiliary Gallery | 17:00</div>
                    {/* title */}
                    <h3 className="text-base font-semibold text-slate-900">Auxiliary Gallery Opening</h3>
                    {/* attendees */}
                    <div className="text-xs text-slate-500">0 attendees</div>

                    {/* actions */}
                    <div className="relative z-10 flex items-center gap-2 pt-2">
                        <button
                            type="button"
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                        >
                            RSVP
                            <ChevronDown className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                        >
                            <Mail className="h-4 w-4" />
                            Invite
                        </button>
                    </div>
                </div>
            </article>
        )
    }

    return (
        <article className="w-[300px] shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_16px_rgba(15,23,42,0.08)] md:w-[380px]">
            {/* cover */}
            <div className="relative overflow-hidden rounded-t-2xl">
                <img
                    src={MOCK_IMG_EVENT}
                    alt="ARTEXPO New York"
                    className="aspect-video w-full object-cover"
                    loading="lazy"
                />
                {/* date badge */}
                <div className="absolute right-4 top-4 flex flex-col items-center rounded-xl border border-slate-200 bg-white px-2 py-1 shadow-sm">
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                        Apr
                    </span>
                    <span className="text-lg font-semibold text-slate-900">9</span>
                </div>
            </div>

            {/* details */}
            <div className="space-y-3 px-4 pb-4 pt-3">
                {/* meta */}
                <div className="text-xs text-slate-500">New York | 22:00</div>
                {/* title */}
                <h3 className="text-base font-semibold text-slate-900">ARTEXPO New York</h3>
                {/* attendees */}
                <div className="text-xs text-slate-500">3 attendees</div>

                {/* actions */}
                <div className="relative z-10 flex items-center gap-2 pt-2">
                    <button
                        type="button"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                        RSVP
                        <ChevronDown className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                        <Mail className="h-4 w-4" />
                        Invite
                    </button>
                </div>
            </div>
        </article>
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

    const navigateToSection = (section: string) => {
        router.push({
            pathname: '/homepage/[section]',
            query: { section },
        })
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
                <section>
                    <div className="group mb-6 flex cursor-pointer items-center gap-2 pr-6">
                        <h2 className="text-2xl font-bold text-slate-900">Upcoming Events</h2>
                        <ChevronRight className="h-6 w-6 text-slate-400 transition-colors group-hover:text-slate-900" />
                    </div>
                    <div className="no-scrollbar -mr-6 flex gap-6 overflow-x-auto pb-4 pr-6">
                        {EVENTS.map((item) => (
                            <EventCard key={item.id} isComingSoon={item.isComingSoon} />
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
        </div>
    )
}
