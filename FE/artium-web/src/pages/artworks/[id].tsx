import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "@/components/SEO/Metadata";
import { MOCK_ARTWORKS } from "@shared/mocks/data/mockArtworks";
import { Section } from "@/@shared/components/ui/Section";
import { ArtworkCard } from "@/@shared/components/ui/ArtworkCard";
export default function ArtworkDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const artwork = MOCK_ARTWORKS.find((a) => a.id === id) || MOCK_ARTWORKS[0];

  // Mock related artworks
  const relatedArtworks = MOCK_ARTWORKS.filter((a) => a.id !== artwork.id).slice(0, 3);

  return (
    <>
      <Metadata title={`${artwork.title} | Artium`} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Left Column: Image */}
        <div className="bg-gray-100 rounded-xl overflow-hidden shadow-sm border border-gray-200">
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
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{artwork.title}</h1>
            <Link
              href={`/profile/${artwork.artistName.toLowerCase().replace(/\s/g, "")}`}
              className="text-lg text-blue-600 hover:underline font-medium"
            >
              by {artwork.artistName}
            </Link>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold mb-2">
              Current Price
            </p>
            <div className="text-3xl font-bold text-gray-900 mb-4">
              {artwork.priceLabel}
            </div>
            <button className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg">
              Buy Now
            </button>
            <div className="mt-4 flex justify-center">
              <button className="text-gray-500 text-sm hover:text-gray-700 font-medium">
                Make an Offer
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Description</h3>
            <p className="text-gray-600 leading-relaxed">
              This is a unique digital artwork created by {artwork.artistName}. It explores themes of color, light, and emotion.
              The piece is part of a limited collection and is verified on the blockchain.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
            <div>
              <span className="block text-sm text-gray-500">Likes</span>
              <span className="block text-xl font-semibold text-gray-900">{artwork.likesCount}</span>
            </div>
            <div>
              <span className="block text-sm text-gray-500">Chain</span>
              <span className="block text-xl font-semibold text-gray-900">Ethereum</span>
            </div>
          </div>
        </div>
      </div>

      <Section title="More from this collection">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {relatedArtworks.map((related) => (
            <ArtworkCard key={related.id} artwork={related} />
          ))}
        </div>
      </Section>
    </>
  );
}
