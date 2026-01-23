import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Metadata } from '@/components/SEO/Metadata'
import { SidebarLayout } from '@shared/components/layout/SidebarLayout'
import type { NextPageWithLayout } from '@shared/types/next'
import { EDITORIAL_ITEMS } from '@domains/editorial/data/editorials'

// Use real editorial data for the editorials section
const EDITORIALS_DATA = EDITORIAL_ITEMS.slice(0, 20).map((item) => ({
    id: item.id,
    title: item.title,
    author: item.author,
    imageUrl: item.imageUrl,
}))

// Events data
const EVENTS_DATA = [
    { id: 1, title: 'ARTEXPO New York', location: 'New York', time: '22:00', month: 'Apr', day: '9', attendees: 3, imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=600&h=400' },
    { id: 2, title: 'Art Basel Miami Beach', location: 'Miami', time: '18:00', month: 'Dec', day: '6', attendees: 12, imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600&h=400' },
    { id: 3, title: 'Frieze London', location: 'London', time: '10:00', month: 'Oct', day: '11', attendees: 8, imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=600&h=400' },
    { id: 4, title: 'The Armory Show', location: 'New York', time: '12:00', month: 'Sep', day: '5', attendees: 5, imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=600&h=400' },
    { id: 5, title: 'Art Paris', location: 'Paris', time: '14:00', month: 'Apr', day: '3', attendees: 7, imageUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=600&h=400' },
    { id: 6, title: 'TEFAF Maastricht', location: 'Maastricht', time: '11:00', month: 'Mar', day: '9', attendees: 4, imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&q=80&w=600&h=400' },
    { id: 7, title: 'Documenta', location: 'Kassel', time: '09:00', month: 'Jun', day: '18', attendees: 15, imageUrl: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&q=80&w=600&h=400' },
    { id: 8, title: 'Venice Biennale', location: 'Venice', time: '10:00', month: 'Apr', day: '20', attendees: 20, imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=600&h=400' },
]

// Mock data for artworks section
const ARTWORKS_DATA = [
    {
        id: 1,
        title: 'Indigo Drift',
        artist: 'Misha Cittadini',
        imageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&q=80&w=600&h=800',
    },
    {
        id: 2,
        title: 'The Wave',
        artist: 'Misha Cittadini',
        imageUrl: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&q=80&w=600&h=600',
    },
    {
        id: 3,
        title: 'Soft Horizon I',
        artist: 'Misha Cittadini',
        imageUrl: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&q=80&w=600&h=700',
    },
    {
        id: 4,
        title: 'Abstract Dreams',
        artist: 'Elena Rodriguez',
        imageUrl: 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&q=80&w=600&h=800',
    },
    {
        id: 5,
        title: 'Color Symphony',
        artist: 'James Chen',
        imageUrl: 'https://images.unsplash.com/photo-1574169208507-84376144848b?auto=format&fit=crop&q=80&w=600&h=500',
    },
    {
        id: 6,
        title: 'Urban Pulse',
        artist: 'Sarah Kim',
        imageUrl: 'https://images.unsplash.com/photo-1620619767323-b95a89183081?auto=format&fit=crop&q=80&w=600&h=700',
    },
    {
        id: 7,
        title: 'Ethereal Light',
        artist: 'Marcus Lee',
        imageUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=600&h=600',
    },
    {
        id: 8,
        title: 'Midnight Blues',
        artist: 'Ana Torres',
        imageUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=600&h=900',
    },
    {
        id: 9,
        title: 'Crimson Tide',
        artist: 'David Kim',
        imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=600&h=700',
    },
    {
        id: 10,
        title: 'Golden Hour',
        artist: 'Sarah Jenkins',
        imageUrl: 'https://plus.unsplash.com/premium_photo-1675813863340-b7e84c4a1fb0?q=80&w=1587&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
    {
        id: 11,
        title: 'Neon Dreams',
        artist: 'Max Power',
        imageUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&q=80&w=600&h=500',
    },
    {
        id: 12,
        title: 'Tranquility',
        artist: 'Emma Watson',
        imageUrl: 'https://images.unsplash.com/photo-1579541814924-49fef17c5be5?q=80&w=1340&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
]

const SectionDetail: NextPageWithLayout = () => {
    const router = useRouter()
    const { section } = router.query

    // Determine title based on section param
    const getTitle = () => {
        if (section === 'editorials') return 'Weekly Editorials For You'
        if (section === 'new-artworks') return 'New Artworks From Users You Follow'
        if (section === 'events') return 'Upcoming Events'
        return 'Collection'
    }

    const handleEditorialClick = (id: string) => {
        router.push(`/editorial/${id}`)
    }

    return (
        <>
            <Metadata title={`${getTitle()} | Artium`} />
            <div className="w-full px-6 py-8">
                <div className="mb-8">
                    <Link
                        href="/homepage"
                        className="mb-4 inline-flex items-center text-sm font-semibold text-slate-500 transition-colors hover:text-slate-900"
                    >
                        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Home
                    </Link>
                    <h1 className="text-3xl font-bold text-slate-900">{getTitle()}</h1>
                </div>

                {/* Masonry Layout */}
                <div className="gap-6 columns-1 md:columns-2 lg:columns-3 xl:columns-4">
                    {section === 'editorials' && EDITORIALS_DATA.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => handleEditorialClick(item.id)}
                            className="mb-6 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                        >
                            <img
                                src={item.imageUrl}
                                alt={item.title}
                                className="h-auto w-full object-cover"
                            />
                            <div className="p-4">
                                <h3 className="mb-1 line-clamp-2 font-bold text-slate-900">{item.title}</h3>
                                <p className="text-sm text-slate-500">By {item.author}</p>
                            </div>
                        </div>
                    ))}
                    {section === 'new-artworks' && ARTWORKS_DATA.map((item) => (
                        <div
                            key={item.id}
                            className="mb-6 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                        >
                            <img
                                src={item.imageUrl}
                                alt={item.title}
                                className="h-auto w-full object-cover"
                            />
                            <div className="p-4">
                                <h3 className="mb-1 font-bold text-slate-900">{item.title}</h3>
                                <p className="text-sm text-slate-500">By {item.artist}</p>
                            </div>
                        </div>
                    ))}
                    {section === 'events' && EVENTS_DATA.map((item) => (
                        <div
                            key={item.id}
                            className="mb-6 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                        >
                            <div className="relative">
                                <img
                                    src={item.imageUrl}
                                    alt={item.title}
                                    className="h-auto w-full object-cover"
                                />
                                <div className="absolute right-3 top-3 flex flex-col items-center rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-sm">
                                    <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-white">
                                        {item.month}
                                    </span>
                                    <span className="text-base font-semibold text-slate-900">{item.day}</span>
                                </div>
                            </div>
                            <div className="p-4">
                                <p className="mb-1 text-xs text-slate-500">{item.location} | {item.time}</p>
                                <h3 className="mb-1 font-bold text-slate-900">{item.title}</h3>
                                <p className="text-sm text-slate-500">{item.attendees} attendees</p>
                            </div>
                        </div>
                    ))}
                    {section !== 'editorials' && section !== 'new-artworks' && section !== 'events' && (
                        <p className="text-slate-500">Content coming soon...</p>
                    )}
                </div>
            </div>
        </>
    )
}

SectionDetail.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>

export default SectionDetail
