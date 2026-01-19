import Image from "next/image";
import { Card, CardContent } from "@shared/components/ui/card";
import { cn } from "@shared/lib/utils";
import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";

type CommunitySpotlightSectionProps = {
  className?: string;
};

const SPOTLIGHT_ARTISTS = [
  {
    top: {
      className: "h-1/3",
      highlightNumber: "8,000+",
      highlightText: "Active Collectors",
      highlightBackgroundColor: "#E9A6A9",
    },
    bottom: {
      className: "h-2/3",
      name: "Chris\nKelly",
      image: "/images/homepage-v2/community-spotlight/img7.png",
    },
  },
  {
    top: {
      className: "h-2/3",
      name: "Abi\nSalami",
      image: "/images/homepage-v2/community-spotlight/img3.png",
    },
    bottom: {
      className: "h-1/3",
      image: "/images/homepage-v2/community-spotlight/img9.png",
    },
  },
  {
    top: {
      className: "h-1/3",
      highlightNumber: "$6.5M+",
      highlightText: "In Artwork Sales",
      highlightBackgroundColor: "#F5FF6B",
    },
    bottom: {
      className: "h-2/3",
      image: "/images/homepage-v2/community-spotlight/img10.png",
    },
  },
  {
    top: {
      className: "h-2/3",
      name: "Mary\nRoyall Wilgis",
      image: "/images/homepage-v2/community-spotlight/img8.png",
    },
    bottom: {
      className: "h-1/3",
      highlightNumber: "40,000+",
      highlightText: "Artworks Sold",
      highlightBackgroundColor: "#80CAFF",
    },
  },
  {
    top: {
      className: "h-full lg:h-[45%]",
      image: "/images/homepage-v2/community-spotlight/img11.png",
    },
    bottom: {
      className: "h-[55%] hidden lg:block",
      name: "Felipe\nGomez",
      image: "/images/homepage-v2/community-spotlight/img2.png",
    },
  },
  {
    className: "lg:hidden",
    bottom: {
      className: "h-full",
      name: "Felipe Gomez",
      image: "/images/homepage-v2/community-spotlight/img2.png",
    },
  },
];

const SpotlightCard = ({
  className,
  artist,
}: {
  className?: string;
  artist: (typeof SPOTLIGHT_ARTISTS)[number];
}) => {
  return (
    <div className={cn("flex flex-col gap-2 lg:gap-3", className, artist.className)}>
      <Card className={cn("border-none bg-transparent only:!h-full empty:hidden", artist.top?.className)}>
        {artist.top?.highlightNumber && (
          <div
            className="flex h-full w-full flex-col justify-between rounded-[10px] p-2 lg:p-3"
            style={{ backgroundColor: artist.top.highlightBackgroundColor }}
          >
            <Heading size="h3" className="text-[32px] font-semibold leading-tight lg:text-[50px]">
              {artist.top.highlightNumber}
            </Heading>
            <Text className="text-sm font-medium leading-tight text-black lg:text-[18px] lg:font-normal">
              {artist.top.highlightText}
            </Text>
          </div>
        )}

        {artist.top?.image && (
          <CardContent className="relative h-full w-full p-0">
            <Image
              src={artist.top.image}
              alt={artist.top.name || "Spotlight Artist"}
              fill
              className="rounded-[10px] object-cover object-top"
              priority
            />

            {artist.top?.name && (
              <Text className="absolute bottom-1 left-2 z-10 whitespace-pre-line text-[18px] font-medium leading-[25px] text-white lg:text-[25px]">
                {artist.top.name}
              </Text>
            )}
          </CardContent>
        )}
      </Card>

      <Card className={cn("border-none bg-transparent only:!h-full empty:hidden", artist.bottom?.className)}>
        {artist.bottom?.highlightNumber && (
          <div
            className="flex h-full w-full flex-col justify-between rounded-[10px] p-2 lg:p-3"
            style={{ backgroundColor: artist.bottom.highlightBackgroundColor }}
          >
            <Heading size="h3" className="text-[32px] font-semibold leading-tight lg:text-[50px]">
              {artist.bottom.highlightNumber}
            </Heading>
            <Text className="text-sm font-medium leading-tight text-black lg:text-[18px] lg:font-normal">
              {artist.bottom.highlightText}
            </Text>
          </div>
        )}

        {artist.bottom?.image && (
          <CardContent className="relative h-full w-full p-0">
            <Image
              src={artist.bottom.image}
              alt={artist.bottom.name || "Spotlight Artist"}
              fill
              className="rounded-[10px] object-cover object-top"
              priority
            />

            {artist.bottom?.name && (
              <Text className="absolute bottom-1 left-2 z-10 whitespace-pre-line text-[18px] font-medium leading-[25px] text-white lg:text-[25px]">
                {artist.bottom.name}
              </Text>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
};

const CommunitySpotlight = ({ className }: CommunitySpotlightSectionProps) => {
  return (
    <LandingPageSection className={cn(className)}>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-5 lg:gap-3">
        {SPOTLIGHT_ARTISTS.map((artist, idx) => (
          <SpotlightCard key={idx} artist={artist} className="h-[252px] lg:h-[452px]" />
        ))}
      </div>
    </LandingPageSection>
  );
};

export default CommunitySpotlight;
