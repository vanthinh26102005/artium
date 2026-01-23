import { useRouter } from 'next/router'
import { Metadata } from '@/components/SEO/Metadata'
import { ArtworkDetailPage } from '@domains/artwork-detail/views/ArtworkDetailPage'
import {
  MOCK_ARTWORK_DETAIL,
  MOCK_MORE_FROM_ARTIST,
  MOCK_SIMILAR_ARTWORKS,
} from '@domains/artwork-detail/mock/mockArtworkDetail'

export default function ArtworkDetailPageRoute() {
  const router = useRouter()
  const { id } = router.query

  // TODO: Fetch artwork detail by id
  // For now, use mock data
  const artwork = MOCK_ARTWORK_DETAIL
  const moreFromArtist = MOCK_MORE_FROM_ARTIST
  const similarArtworks = MOCK_SIMILAR_ARTWORKS

  return (
    <>
      <Metadata title={`${artwork.title} | Artium`} />
      <ArtworkDetailPage
        artwork={artwork}
        moreFromArtist={moreFromArtist}
        similarArtworks={similarArtworks}
      />
    </>
  )
}
