'use client'

import { ProfileArtwork } from '@domains/profile/types'
import { ArtworkCardCompact } from '../shared/ArtworkCardCompact'

type SimilarArtworksSectionProps = {
    artworks: ProfileArtwork[]
}

export const SimilarArtworksSection = ({ artworks }: SimilarArtworksSectionProps) => {
    if (artworks.length === 0) return null

    return (
        <section className="mb-12">
            <h2 className="mb-6 text-xl font-semibold text-slate-900 lg:text-2xl">
                Similar to this Artwork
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
