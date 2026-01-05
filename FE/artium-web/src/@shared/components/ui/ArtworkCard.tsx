import React from "react";
import Link from "next/link";
import { Artwork } from "@shared/types";

interface ArtworkCardProps {
  artwork: Artwork;
}

export const ArtworkCard: React.FC<ArtworkCardProps> = ({ artwork }) => {
  return (
    <Link href={`/artworks/${artwork.id}`} className="group block">
      <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden border border-gray-200">
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          {/* Placeholder for image - using img tag for now, could be Next/Image later */}
          <img
            src={artwork.coverUrl}
            alt={artwork.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-lg text-gray-900 truncate">
            {artwork.title}
          </h3>
          <p className="text-sm text-gray-500 mb-2">{artwork.artistName}</p>
          <div className="flex justify-between items-center mt-3">
            <span className="font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded text-sm">
              {artwork.priceLabel}
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              ♥ {artwork.likesCount}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};
