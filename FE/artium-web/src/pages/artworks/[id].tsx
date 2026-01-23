import { useRouter } from 'next/router'
import { Metadata } from '@/components/SEO/Metadata'
import { ArtworkDetailPage } from '@domains/artwork-detail/views/ArtworkDetailPage'
import { getArtworkDetailById, MOCK_ARTWORK_DETAIL } from '@domains/artwork-detail/mock/mockArtworkDetail'

export default function ArtworkDetailPageRoute() {
  const router = useRouter()
  const { id } = router.query

  // Get artwork detail by ID from mock data
  // Falls back to first artwork if ID not found
  const artworkId = typeof id === 'string' ? id : ''
  const artwork = getArtworkDetailById(artworkId) || MOCK_ARTWORK_DETAIL

  return (
    <>
      <Metadata title={`${artwork.title} | Artium`} />
      <ArtworkDetailPage artwork={artwork} />
    </>
  )
}
