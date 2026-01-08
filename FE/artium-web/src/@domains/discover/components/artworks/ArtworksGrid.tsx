// third-party
import { Masonry } from "masonic";

// @domains - discover
import { DiscoveryArtworkCard } from "@domains/discover/components/cards/DiscoveryArtworkCard";
import { mockArtworks, type DiscoverArtwork } from "@domains/discover/mock/mockArtworks";

type ArtworksGridProps = {
  isImageSearch: boolean;
  onExitImageSearch: () => void;
};

const MasonryCard = ({ data }: { data: DiscoverArtwork }) => {
  return <DiscoveryArtworkCard artwork={data} />;
};

export const ArtworksGrid = ({
  isImageSearch,
  onExitImageSearch,
}: ArtworksGridProps) => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  if (isImageSearch) {
    return (
      <section className="mt-6">
        {/* image search */}
        <div className="flex justify-center">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[0_6px_16px_rgba(15,23,42,0.08)]">
            <p className="text-lg font-semibold text-slate-900">
              Image search mode (mock). Upload/choose image later.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              We will add image matching and upload flow in a future PR.
            </p>
            <button
              type="button"
              onClick={onExitImageSearch}
              className="mt-6 inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300"
            >
              Exit image search
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mt-6">
      {/* masonry */}
      <Masonry
        items={mockArtworks}
        columnWidth={160}
        columnGutter={16}
        rowGutter={16}
        overscanBy={2}
        maxColumnCount={6}
        scrollFps={12}
        render={MasonryCard}
        itemKey={(item) => item.id}
        className="w-full"
        ssrWidth={1200}
        ssrHeight={800}
      />
    </div>
  );
};
