import { useRouter } from 'next/router'
import Link from 'next/link'
import Image from 'next/image'
import { Metadata } from '@/components/SEO/Metadata'
import { MOCK_ARTWORKS } from '@shared/mocks/data/mockArtworks'
import { Section } from '@/@shared/components/ui/Section'
import { ArtworkCard } from '@/@shared/components/ui/ArtworkCard'

export default function ArtworkDetailPage() {
  const router = useRouter()
  const { id } = router.query

  const artwork = MOCK_ARTWORKS.find((a) => a.id === id) || MOCK_ARTWORKS[0]

  // Mock related artworks
  const relatedArtworks = MOCK_ARTWORKS.filter((a) => a.id !== artwork.id).slice(0, 3)

  const handleBuyNow = () => {
    router.push(`/checkout/${artwork.id}`)
  }

  return (
    <>
      <Metadata title={`${artwork.title} | Artium`} />

      <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left Column: Image */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-100 shadow-sm">
          <Image
            src={artwork.coverUrl}
            alt={artwork.title}
            width={1200}
            height={900}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-auto w-full object-cover"
          />
        </div>

        {/* Right Column: Info */}
        <div className="flex flex-col space-y-6">
          <div>
            <h1 className="mb-2 text-4xl font-bold text-gray-900">{artwork.title}</h1>
            <Link
              href={`/profile/${artwork.artistName.toLowerCase().replace(/\s/g, '')}`}
              className="text-lg font-medium text-blue-600 hover:underline"
            >
              by {artwork.artistName}
            </Link>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="mb-2 text-sm font-semibold tracking-wide text-gray-500 uppercase">
              Current Price
            </p>
            <div className="mb-4 text-3xl font-bold text-gray-900">{artwork.priceLabel}</div>
            <button
              onClick={handleBuyNow}
              className="w-full rounded-lg bg-blue-600 py-3 text-lg font-bold text-white shadow-md transition-colors hover:bg-blue-700 hover:shadow-lg"
            >
              Buy Now
            </button>
            <div className="mt-4 flex justify-center">
              <button className="text-sm font-medium text-gray-500 hover:text-gray-700">
                Make an Offer
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Description</h3>
            <p className="leading-relaxed text-gray-600">
              This is a unique digital artwork created by {artwork.artistName}. It explores themes
              of color, light, and emotion. The piece is part of a limited collection and is
              verified on the blockchain.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-4">
            <div>
              <span className="block text-sm text-gray-500">Likes</span>
              <span className="block text-xl font-semibold text-gray-900">
                {artwork.likesCount}
              </span>
            </div>
            <div>
              <span className="block text-sm text-gray-500">Chain</span>
              <span className="block text-xl font-semibold text-gray-900">Ethereum</span>
            </div>
          </div>
        </div>
      </div>

      <Section title="More from this collection">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedArtworks.map((related) => (
            <ArtworkCard key={related.id} artwork={related} />
          ))}
        </div>
      </Section>
    </>
  )
}
