import React from "react";
import { Masonry } from "masonic";
import {
  mockTopPicksArtworks,
  type TopPicksArtwork,
} from "@domains/discover/mock/mockTopPicksArtworks";
import { ArtworkThumbnailCard } from "@domains/discover/components/cards/ArtworkThumbnailCard";

const MasonryCard = ({ data }: { data: TopPicksArtwork }) => {
  return <ArtworkThumbnailCard artwork={data} />;
};

export const TopPicksMasonry = () => {
  return (
    <div className="mt-6">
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
