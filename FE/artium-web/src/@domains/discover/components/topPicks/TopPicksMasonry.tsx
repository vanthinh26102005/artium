// third-party
import { Masonry } from "masonic";

// @domains - discover
import { ArtworkThumbnailCard } from "@domains/discover/components/cards/ArtworkThumbnailCard";
import {
  mockTopPicksArtworks,
  type TopPicksArtwork,
} from "@domains/discover/mock/mockTopPicksArtworks";

const MasonryCard = ({ data }: { data: TopPicksArtwork }) => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return <ArtworkThumbnailCard artwork={data} />;
};

export const TopPicksMasonry = () => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return (
    <div className="mt-6">
      {/* masonry */}
      <Masonry
        items={mockTopPicksArtworks}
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
