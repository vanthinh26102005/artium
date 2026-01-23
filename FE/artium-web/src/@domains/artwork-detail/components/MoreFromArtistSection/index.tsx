'use client'

import { ProfileArtwork } from '@domains/profile/types'
import { ArtworkCardCompact } from '../shared/ArtworkCardCompact'

type MoreFromArtistSectionProps = {
    artworks: ProfileArtwork[]
    artistName: string
}

export const MoreFromArtistSection = ({
    artworks,
    artistName,
}: MoreFromArtistSectionProps) => {
    if (artworks.length === 0) return null

    return (
        <section className="mb-12">
            <h2 className="mb-6 text-slate-900" style={{ fontFamily: 'Inter', fontSize: '14px', lineHeight: '20px', fontWeight: 500, letterSpacing: '0%' }}>
                More from {artistName}
            </h2>

            {/* Horizontal Scroll Container */}
            <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-track-slate-100 scrollbar-thumb-slate-300">
                {artworks.map((artwork) => (
                    <ArtworkCardCompact key={artwork.id} artwork={artwork} />
                ))}
            </div>
        </section>
    )
}
