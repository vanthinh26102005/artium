import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Metadata } from '@/components/SEO/Metadata'
import { SidebarLayout } from '@shared/components/layout/SidebarLayout'
import type { NextPageWithLayout } from '@shared/types/next'

// Re-use mock data (in real app, this should be fetched or imported)
const MOCK_IMAGES = [
    'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&q=80&w=600&h=800',
    'https://images.unsplash.com/photo-1574169208507-84376144848b?auto=format&fit=crop&q=80&w=600&h=500',
    'https://images.unsplash.com/photo-1620619767323-b95a89183081?auto=format&fit=crop&q=80&w=600&h=700',
    'https://images.unsplash.com/photo-1551024601-564d6d67e8fd?auto=format&fit=crop&q=80&w=600&h=600',
    'https://images.unsplash.com/photo-1579783902614-a3fb392796a5?auto=format&fit=crop&q=80&w=600&h=800',
    'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=600&h=600',
    'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=600&h=700',
    'https://images.unsplash.com/photo-1515405295579-ba7b454989d3?auto=format&fit=crop&q=80&w=600&h=900',
    'https://images.unsplash.com/photo-1569172131633-cf85ea14418d?auto=format&fit=crop&q=80&w=600&h=500',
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
                <div className="space-y-6 gap-6 columns-1 md:columns-2 lg:columns-3 xl:columns-4">
                    {MOCK_IMAGES.map((src, i) => (
                        <div
                            key={i}
                            className="mb-6 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                        >
                            <img src={src} alt="Gallery Item" className="h-auto w-full object-cover" />
                            <div className="p-4">
                                <h3 className="mb-1 font-bold text-slate-900">Abstract Composition {i + 1}</h3>
                                <p className="text-sm text-slate-500">By Artist Name</p>
                            </div>
                        </div>
                    ))}
                    {[...MOCK_IMAGES].reverse().map((src, i) => (
                        <div
                            key={`rev-${i}`}
                            className="mb-6 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                        >
                            <img src={src} alt="Gallery Item" className="h-auto w-full object-cover" />
                            <div className="p-4">
                                <h3 className="mb-1 font-bold text-slate-900">Modern Art Piece {i + 1}</h3>
                                <p className="text-sm text-slate-500">By Artist Name</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    )
}

SectionDetail.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>

export default SectionDetail
