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

// Mock data for artworks section
const ARTWORKS_DATA = [
    {
        id: 1,
        title: 'Indigo Drift',
        artist: 'Misha Cittadini',
        imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb392796a5?auto=format&fit=crop&q=80&w=600&h=800',
    },
    {
        id: 2,
        title: 'The Wave',
        artist: 'Misha Cittadini',
        imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=600&h=600',
    },
    {
        id: 3,
        title: 'Soft Horizon I',
        artist: 'Misha Cittadini',
        imageUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=600&h=700',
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
        imageUrl: 'https://images.unsplash.com/photo-1551024601-564d6d67e8fd?auto=format&fit=crop&q=80&w=600&h=600',
    },
    {
        id: 8,
        title: 'Midnight Blues',
        artist: 'Ana Torres',
        imageUrl: 'https://images.unsplash.com/photo-1515405295579-ba7b454989d3?auto=format&fit=crop&q=80&w=600&h=900',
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
                    {section !== 'editorials' && section !== 'new-artworks' && (
                        <p className="text-slate-500">Content coming soon...</p>
                    )}
                </div>
            </div>
        </>
    )
}

SectionDetail.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>

export default SectionDetail
