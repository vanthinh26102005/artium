import Image from "next/image";
import Masonry from "react-masonry-css";
import { Heart, MessageCircle } from "lucide-react";
import { ProfileMoment } from "@domains/profile/types";
import { cn } from "@shared/lib/utils";

interface ProfileMomentsMasonryProps {
  moments: ProfileMoment[];
}

const breakpointColumns = {
  default: 4,
  1280: 3,
  1024: 2,
  640: 1,
};

const aspectVariants = ["aspect-[4/5]", "aspect-[3/4]", "aspect-square"];

export const ProfileMomentsMasonry = ({ moments }: ProfileMomentsMasonryProps) => {
  return (
    <Masonry
      breakpointCols={breakpointColumns}
      className="flex w-full gap-6"
      columnClassName="space-y-6"
    >
      {moments.map((moment, index) => {
        const aspect = aspectVariants[index % aspectVariants.length];
        return (
          <div
            key={moment.id}
            className="break-inside-avoid rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <div className={cn("relative w-full overflow-hidden rounded-t-2xl bg-slate-100", aspect)}>
              <Image
                src={moment.imageUrl}
                alt={moment.title}
                fill
                sizes="(min-width: 1280px) 22rem, (min-width: 1024px) 45vw, 90vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5" />
                  {moment.likes}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageCircle className="h-3.5 w-3.5" />
                  {moment.comments}
                </span>
              </div>
              <p className="text-sm text-slate-800 leading-snug line-clamp-3">{moment.title}</p>
            </div>
          </div>
        );
      })}
    </Masonry>
  );
};
