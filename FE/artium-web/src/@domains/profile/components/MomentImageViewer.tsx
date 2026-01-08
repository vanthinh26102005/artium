// react
import { useState } from "react";

// next
import Image from "next/image";

// third-party
import { Maximize } from "lucide-react";

// @shared - utils
import { cn } from "@shared/lib/utils";

type MomentImageViewerProps = {
  imageUrl: string;
  alt: string;
  className?: string;
};

export const MomentImageViewer = ({
  imageUrl,
  alt,
  className,
}: MomentImageViewerProps) => {
  const [showControls, setShowControls] = useState(false);

  const handleFullscreen = () => {
    const element = document.getElementById("moment-image-container");
    if (element) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        element.requestFullscreen();
      }
    }
  };

  return (
    <div
      id="moment-image-container"
      className={cn(
        "relative w-full h-full bg-slate-900 rounded-2xl lg:rounded-3xl overflow-hidden group",
        className
      )}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
      onTouchStart={() => setShowControls(true)}
    >
      <Image
        src={imageUrl}
        alt={alt}
        fill
        sizes="(min-width: 1536px) 480px, (min-width: 1024px) 380px, 400px"
        className="object-cover"
        priority
      />

      {/* Overlay Controls */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent transition-opacity duration-300",
          showControls ? "opacity-100" : "opacity-0"
        )}
      >
        {/* Fullscreen Button */}
        <div className="absolute bottom-0 right-0 p-4">
          <button
            onClick={handleFullscreen}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
            aria-label="Fullscreen"
          >
            <Maximize className="h-5 w-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
