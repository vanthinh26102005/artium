import { Metadata } from "@/components/SEO/Metadata";
import { MOCK_ARTWORKS } from "@shared/mocks/data/mockArtworks";
import { ArtworkCard } from "@shared/components/ui/ArtworkCard";
import { Section } from "@shared/components/ui/Section";

export default function DiscoverPage() {
  return (
    <>
      <Metadata title="Discover | Artium" />
      <div className="space-y-8">
        <div className="bg-blue-600 rounded-xl p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-4">Discover Digital Art</h1>
          <p className="text-blue-100 text-lg max-w-2xl">
            Explore the latest creations from our community of artists. Find your next masterpiece today.
          </p>
        </div>

        <Section title="Trending Artworks">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_ARTWORKS.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} />
            ))}
          </div>
        </Section>
      </div>
    </>
  );
}
