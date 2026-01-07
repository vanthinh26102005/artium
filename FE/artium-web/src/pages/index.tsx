import Link from "next/link";
import { Metadata } from "@/components/SEO/Metadata";
import { MOCK_ARTWORKS } from "@shared/mocks/data/mockArtworks";
import { ArtworkCard } from "@/@shared/components/ui/ArtworkCard";
import { Section } from "@/@shared/components/ui/Section";

export default function Home() {
  const featuredArtworks = MOCK_ARTWORKS.slice(0, 3);

  return (
    <>
      <Metadata
        title="Artium | Digital Art Marketplace"
        description="Discover, collect, and sell extraordinary NFTs"
      />

      <div className="text-center py-20 px-4 mb-12 bg-linear-to-b from-blue-50 to-white rounded-b-3xl">
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
          Discover, collect, and sell <br />
          <span className="text-blue-600">extraordinary NFTs</span>
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Artium is the {"world's"} first and largest NFT marketplace.
          Collect digital art, music, videos, and more.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/discover"
            className="px-8 py-3 bg-blue-600 text-white text-lg font-bold rounded-full hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl"
          >
            Explore
          </Link>
          <button className="px-8 py-3 bg-white text-blue-600 text-lg font-bold rounded-full border border-blue-200 hover:border-blue-300 transition-all shadow-sm hover:shadow-md">
            Create
          </button>
        </div>
      </div>

      <Section title="Featured Artworks">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredArtworks.map((artwork) => (
            <ArtworkCard key={artwork.id} artwork={artwork} />
          ))}
        </div>
      </Section>
    </>
  );
}
