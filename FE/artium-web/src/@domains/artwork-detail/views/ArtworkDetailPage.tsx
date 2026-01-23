'use client'

import { ArtworkDetail } from '../types'
import { ProfileArtwork } from '@domains/profile/types'
import { HeroSection } from '../components/HeroSection'
import { TabsSection } from '../components/TabsSection'
import { MoreFromArtistSection } from '../components/MoreFromArtistSection'
import { SimilarArtworksSection } from '../components/SimilarArtworksSection'

type ArtworkDetailPageProps = {
    artwork: ArtworkDetail
    moreFromArtist: ProfileArtwork[]
    similarArtworks: ProfileArtwork[]
}

export const ArtworkDetailPage = ({
    artwork,
    moreFromArtist,
    similarArtworks,
}: ArtworkDetailPageProps) => {
    return (
        <div className="mx-auto max-w-[1400px] px-6 py-8 lg:px-10">
            {/* Hero Section */}
            <HeroSection artwork={artwork} />

            {/* Tabs Section */}
            <TabsSection artwork={artwork} />

            {/* More From Artist */}
            <MoreFromArtistSection
                artworks={moreFromArtist}
                artistName={artwork.creator.displayName}
            />

            {/* Similar Artworks */}
            <SimilarArtworksSection artworks={similarArtworks} />
        </div>
    )
}
