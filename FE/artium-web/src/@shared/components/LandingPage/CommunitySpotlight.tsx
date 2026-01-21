import Image from "next/image";
import { Card, CardContent } from "@shared/components/ui/card";
import Marquee from "@shared/components/ui/marquee";
import { cn } from "@shared/lib/utils";
import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";
import { useMemo, useState, type CSSProperties } from "react";

type CommunitySpotlightSectionProps = {
  className?: string;
};

type SpotlightBlock = {
  image?: string;
  name?: string;
  highlightNumber?: string;
  highlightText?: string;
  highlightBackgroundColor?: string;
  className?: string;
};

type SpotlightItem =
  | { layout: "full"; full: SpotlightBlock; className?: string }
  | {
      layout: "split-small-top" | "split-large-top";
      top: SpotlightBlock;
      bottom: SpotlightBlock;
      className?: string;
    };

const SPOTLIGHT_ARTISTS: SpotlightItem[] = [
  {
    layout: "split-small-top",
    top: {
      highlightNumber: "8,000+",
      highlightText: "Active Collectors",
      highlightBackgroundColor: "#F5C6CB",
    },
    bottom: {
      image: "/images/homepage-v2/community-spotlight/art-1.jpg",
      name: "Abi Salami",
    },
  },
  {
    layout: "full",
    full: {
      image: "/images/homepage-v2/community-spotlight/art-3.jpg",
      name: "Manuela Karin Knaut",
    },
  },
  {
    layout: "split-large-top",
    top: {
      image: "/images/homepage-v2/community-spotlight/art-11.jpg",
      name: "Chris Kelly",
    },
    bottom: {
      highlightNumber: "6,000+",
      highlightText: "In Artwork Sold",
      highlightBackgroundColor: "#35c9ee",
    },
  },
  {
    layout: "full",
    full: {
      image: "/images/homepage-v2/community-spotlight/art-4.jpg",
      name: "Featured",
    },
  },
  {
    layout: "split-small-top",
    top: {
      highlightNumber: "15,000+",
      highlightText: "Artworks Sold",
      highlightBackgroundColor: "#f19b10",
    },
    bottom: {
      image: "/images/homepage-v2/community-spotlight/art-8.jpg",
      name: "Susan Washington",
    },
  },
  {
    layout: "full",
    full: {
      image: "/images/homepage-v2/community-spotlight/art-6.jpg",
      name: "Featured",
    },
  },
  {
    layout: "split-large-top",
    top: {
      image: "/images/homepage-v2/community-spotlight/art-7.jpg",
      name: "Featured",
    },
    bottom: {
      highlightNumber: "$4.5M+",
      highlightText: "In Artwork Sales",
      highlightBackgroundColor: "#22D877",
    },
  },
];

const CARD_HEIGHT = 420;
const SPLIT_WIDTH = 240;
const FULL_WIDTH = 320;
const SPLIT_TOP_LARGE = "70%";
const SPLIT_TOP_SMALL = "30%";
const SPLIT_BOTTOM_LARGE = "70%";
const SPLIT_BOTTOM_SMALL = "30%";

const SpotlightCard = ({ artist, className }: { className?: string; artist: SpotlightItem }) => {
  if (artist.layout === "full") {
    const full = artist.full;
    if (!full.image) return null;
    return (
      <Card
        className={cn(
          "relative overflow-hidden rounded-[14px] border-none bg-transparent shadow-none",
          className,
        )}
        style={{ height: CARD_HEIGHT, minWidth: FULL_WIDTH, maxWidth: FULL_WIDTH }}
      >
        <CardContent className="relative h-full w-full p-0">
          <Image
            src={full.image}
            alt={full.name || "Spotlight Artist"}
            fill
            className="object-cover object-center"
            sizes={`${FULL_WIDTH}px`}
          />
          {full.name && (
            <Text className="absolute bottom-3 left-3 z-10 text-base font-semibold text-white drop-shadow">
              {full.name}
            </Text>
          )}
        </CardContent>
      </Card>
    );
  }

  const top = artist.top;
  const bottom = artist.bottom;
  const isLargeTop = artist.layout === "split-large-top";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl bg-transparent",
        className,
        artist.className,
      )}
      style={{ height: CARD_HEIGHT, minWidth: SPLIT_WIDTH, maxWidth: SPLIT_WIDTH }}
    >
      <Card
        className={cn(
          "border-none bg-transparent shadow-none",
          artist.top?.className,
        )}
        style={{ height: isLargeTop ? SPLIT_TOP_LARGE : SPLIT_TOP_SMALL }}
      >
        {top.highlightNumber ? (
          <div
            className="flex h-full w-full flex-col justify-between rounded-[12px] p-3"
            style={{ backgroundColor: top.highlightBackgroundColor }}
          >
            <Heading size="h3" className="text-[28px] font-semibold leading-tight lg:text-[40px]">
              {top.highlightNumber}
            </Heading>
            <Text className="text-sm font-medium leading-tight text-black lg:text-[18px] lg:font-normal">
              {top.highlightText}
            </Text>
          </div>
        ) : top.image ? (
          <CardContent className="relative h-full w-full overflow-hidden rounded-[12px] p-0">
            <Image
              src={top.image}
              alt={top.name || "Spotlight Artist"}
              fill
              className="object-cover object-center"
              sizes="200px"
            />
            {top.name && (
              <Text className="absolute bottom-2 left-2 z-10 whitespace-pre-line text-[16px] font-semibold leading-5 text-white drop-shadow">
                {top.name}
              </Text>
            )}
          </CardContent>
        ) : null}
      </Card>

      <Card
        className={cn(
          "border-none bg-transparent shadow-none",
          artist.bottom?.className,
        )}
        style={{ height: isLargeTop ? SPLIT_BOTTOM_SMALL : SPLIT_BOTTOM_LARGE }}
      >
        {bottom.highlightNumber ? (
          <div
            className="flex h-full w-full flex-col justify-between rounded-[12px] p-3"
            style={{ backgroundColor: bottom.highlightBackgroundColor }}
          >
            <Heading size="h3" className="text-[28px] font-semibold leading-tight lg:text-[40px]">
              {bottom.highlightNumber}
            </Heading>
            <Text className="text-sm font-medium leading-tight text-black lg:text-[18px] lg:font-normal">
              {bottom.highlightText}
            </Text>
          </div>
        ) : bottom.image ? (
          <CardContent className="relative h-full w-full overflow-hidden rounded-[12px] p-0">
            <Image
              src={bottom.image}
              alt={bottom.name || "Spotlight Artist"}
              fill
              className="object-cover object-center"
              sizes="200px"
            />
            {bottom.name && (
              <Text className="absolute bottom-2 left-2 z-10 whitespace-pre-line text-[16px] font-semibold leading-5 text-white drop-shadow">
                {bottom.name}
              </Text>
            )}
          </CardContent>
        ) : null}
      </Card>
    </div>
  );
};

const CommunitySpotlight = ({ className }: CommunitySpotlightSectionProps) => {
  const [paused, setPaused] = useState(false);
  const style = useMemo<CSSProperties>(
    () => ({ "--marquee-play": paused ? "paused" : "running" } as CSSProperties),
    [paused],
  );

  return (
    <div className={cn("bg-black", className)}>
      <LandingPageSection className="!max-w-full !px-0 lg:!px-0">
        <div
          className="group relative overflow-hidden py-4"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <Marquee className="landing-marquee !p-0 [--gap:18px]" pauseOnHover repeat={3} style={style}>
            {SPOTLIGHT_ARTISTS.map((artist, idx) => (
              <SpotlightCard key={idx} artist={artist} />
            ))}
          </Marquee>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-black to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-black to-transparent" />
        </div>
      </LandingPageSection>
      <style jsx>{`
        :global(.landing-marquee) {
          --duration: 40s;
          --gap: 18px;
        }
        :global(.landing-marquee .animate-marquee) {
          animation: landing-marquee-horizontal var(--duration) linear infinite;
          animation-play-state: var(--marquee-play, running);
          will-change: transform;
        }
        :global(.landing-marquee .animate-marquee-vertical) {
          animation: landing-marquee-vertical var(--duration) linear infinite;
          animation-play-state: var(--marquee-play, running);
          will-change: transform;
        }
        :global(.landing-marquee:hover .animate-marquee),
        :global(.landing-marquee:hover .animate-marquee-vertical) {
          animation-play-state: var(--marquee-play, paused);
        }
        @keyframes landing-marquee-horizontal {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(calc(-100% - var(--gap)));
          }
        }
        @keyframes landing-marquee-vertical {
          0% {
            transform: translateY(0);
          }
          100% {
            transform: translateY(calc(-100% - var(--gap)));
          }
        }
      `}</style>
    </div>
  );
};

export default CommunitySpotlight;
