import Image from "next/image";
import Marquee from "@shared/components/ui/marquee";
import { Card } from "@shared/components/ui/card";
import { cn } from "@shared/lib/utils";
import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";

type ArtistCardBase = {
  name?: string;
  location?: string;
  className?: string;
};

type VideoCard = ArtistCardBase & {
  type: "video";
  videoSrc: string;
};

type QuoteCard = ArtistCardBase & {
  type: "quote";
  quote: string | JSX.Element;
  avatarSrc?: string;
};

type ArtistCard = VideoCard | QuoteCard;

const ARTIST_DATA: ArtistCard[] = [
  {
    type: "quote",
    name: "Archana Karunakaran",
    location: "Chennai, India",
    quote:
      '“As an international artist showcasing at Superfine Art Fair, Cohart made a fantastic sales partner. Handled transactions seamlessly, saving me the hassle of POS machines and transfers. They were also super prompt and efficient with payouts—absolutely trustworthy!”',
    avatarSrc: "/images/homepage/v2/list-artists/Archana.png",
    className: "bg-[#F5FF6B]",
  },
  {
    type: "video",
    name: "Susan Washington",
    location: "Baltimore",
    videoSrc: "/videos/homepage/v2/list-artists/Susan.mp4",
    className: "bg-[#0F6BFF]",
  },
  {
    type: "quote",
    name: "Vincenzo Cohen",
    location: "Rome, Italy",
    quote:
      "“Working with the Cohart team was wonderful. They were very helpful to each of my needs, cleared up all my doubts, and were a great support during the fair, especially when I had problems during the sales process. I felt a great human connection and support!”",
    avatarSrc: "/images/homepage/v2/list-artists/Vincenso.png",
    className: "bg-[#FFD0D2]",
  },
  {
    type: "video",
    name: "Tommy Lei",
    location: "Los Angeles",
    videoSrc: "/videos/homepage/v2/list-artists/TimmyLei.mp4",
    className: "bg-[#FD6821]",
  },
];

const TestimonialVideoCard = ({ name, location, videoSrc, className }: VideoCard) => {
  return (
    <Card
      className={cn(
        "flex h-[280px] w-[190px] flex-col space-y-4 rounded-[16px] border-none p-4 text-white lg:h-[420px] lg:w-[240px]",
        className,
      )}
    >
      <div className="space-y-1 text-center">
        <Text className="text-lg font-semibold text-white">{name}</Text>
        <Text className="text-sm text-white/80">{location}</Text>
      </div>
      <div className="h-[180px] w-full overflow-hidden rounded-[12px] bg-black/30 lg:h-[320px]">
        <video src={videoSrc} className="h-full w-full object-cover" controls muted autoPlay loop playsInline />
      </div>
    </Card>
  );
};

const ArtistQuoteCard = ({ quote, name, location, avatarSrc, className }: QuoteCard) => {
  return (
    <Card
      className={cn(
        "flex h-[280px] w-[280px] flex-col justify-between space-y-4 rounded-[16px] border-none px-4 py-6 text-black lg:h-[420px] lg:w-[340px] lg:p-8",
        className,
      )}
    >
      <p className="text-sm leading-relaxed text-black lg:text-lg">{quote}</p>
      <div className="flex items-center gap-3 pt-2">
        <div className="relative h-12 w-12 overflow-hidden rounded-full bg-white/60">
          {avatarSrc && <Image src={avatarSrc} alt={name || "Artist avatar"} fill className="object-cover" />}
        </div>
        <div>
          <Text className="text-base font-semibold text-black">{name}</Text>
          <Text className="text-sm text-black/70">{location}</Text>
        </div>
      </div>
    </Card>
  );
};

type ListArtistsSectionProps = {
  className?: string;
};

const TestimonialsSection = ({ className }: ListArtistsSectionProps) => {
  return (
    <div className={className}>
      <LandingPageSection className="!pb-0">
        <Heading
          as="h2"
          size="h2"
          tone="light"
          className="mx-auto text-center text-[28px] font-medium leading-[1.2] lg:max-w-3xl lg:text-[48px]"
        >
          Meet the Community Using Cohart to Scale Their Success
        </Heading>
      </LandingPageSection>

      <LandingPageSection className="!pt-0">
        <Marquee className="!p-0 [--gap:1rem]" pauseOnHover repeat={3}>
          {ARTIST_DATA.map((artist, idx) =>
            artist.type === "video" ? (
              <TestimonialVideoCard key={idx} {...artist} />
            ) : (
              <ArtistQuoteCard key={idx} {...artist} />
            ),
          )}
        </Marquee>
      </LandingPageSection>
    </div>
  );
};

export default TestimonialsSection;
