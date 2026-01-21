import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { Card } from "@shared/components/ui/card";
import Marquee from "@shared/components/ui/marquee";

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
  backgroundColor: string;
};

type QuoteCard = ArtistCardBase & {
  type: "quote";
  quote: string | ReactNode;
  avatarSrc?: string;
  backgroundColor: string;
};

type ArtistCard = VideoCard | QuoteCard;

const ARTIST_DATA: ArtistCard[] = [
  {
    type: "quote",
    name: "Archana Karunakaran",
    location: "Chennai, India",
    quote: (
      <>
        &ldquo;As an international artist showcasing at Superfine Art Fair,{" "}
        <span className="font-bold">Artium made a fantastic sales partner.</span> Handled transactions seamlessly,
        saving me the hassle of POS machines and transfers. They were also super prompt and efficient with
        payouts&mdash;absolutely trustworthy!&rdquo;
      </>
    ),
    avatarSrc: "/images/homepage-v2/list-artists/Archana.png",
    backgroundColor: "#F5FF6B",
  },
  {
    type: "video",
    name: "Susan Washington",
    location: "Baltimore",
    videoSrc: "/videos/homepage/v2/list-artists/video.mp4",
    backgroundColor: "#0F6BFF",
  },
  {
    type: "quote",
    name: "Vincenzo Cohen",
    location: "Rome, Italy",
    quote: (
      <>
        &ldquo;<span className="font-bold">Working with the Artium team was wonderful.</span> They were very helpful to
        each of my needs, cleared up all my doubts, and were a great support during the fair, especially when I had
        problems during the sales process. I felt a great human connection and support!&rdquo;
      </>
    ),
    avatarSrc: "/images/homepage-v2/list-artists/Vincenso.png",
    backgroundColor: "#FFD0D2",
  },
  {
    type: "video",
    name: "Tommy Lei",
    location: "Los Angeles",
    videoSrc: "/videos/homepage/v2/list-artists/video-1.mp4",
    backgroundColor: "#FD6821",
  },
];

// Testimonial Video Card Component
type TestimonialVideoCardProps = {
  name?: string;
  location?: string;
  videoSrc?: string;
  backgroundColor: string;
};

const TestimonialVideoCard = ({ name, location, videoSrc, backgroundColor }: TestimonialVideoCardProps) => {
  return (
    <Card
      className="flex h-[273px] w-[183px] flex-col space-y-[20px] rounded-[16px] border-none p-4 lg:!h-[415px] lg:!w-[219px] lg:space-y-[15px] lg:!rounded-[16.7px] lg:p-[10px] lg:pt-[20px]"
      style={{ backgroundColor }}
    >
      {/* Info */}
      <div className="space-y-1 self-stretch font-inter lg:space-y-0 lg:font-monument-grotes">
        {/* Artist name */}
        <Text className="text-center text-[16px] font-semibold leading-[150%] !text-white lg:text-[18px] lg:font-bold lg:leading-[120%]">
          {name}
        </Text>

        {/* Artist location */}
        <Text className="text-center text-[12px] font-normal leading-[130%] !text-white lg:text-[16px] lg:leading-[120%]">
          {location}
        </Text>
      </div>

      {/* Video content */}
      <div className="h-[177px] w-[151px] overflow-hidden rounded-[12px] lg:h-[329px] lg:w-[199px] lg:rounded-b-[12.52px] lg:rounded-t-none">
        <video src={videoSrc} className="h-full w-full object-cover" controls muted autoPlay loop playsInline />
      </div>
    </Card>
  );
};

// Artist Quote Card Component
type ArtistQuoteCardProps = {
  quote?: ReactNode;
  name?: string;
  location?: string;
  avatarSrc?: string;
  backgroundColor: string;
};

const ArtistQuoteCard = ({ quote, name, location, avatarSrc, backgroundColor }: ArtistQuoteCardProps) => {
  return (
    <Card
      className="flex h-[273px] w-[275px] flex-col space-y-[20px] rounded-[16px] border-none px-4 py-8 font-inter lg:!h-[415px] lg:!w-[350px] lg:space-y-[16.7px] lg:!rounded-[16.7px] lg:p-[33.4px] lg:font-monument-grotes"
      style={{ backgroundColor }}
    >
      {/* Artist quote */}
      <p className="h-[250px] text-[12px] leading-[125%] text-[#1A1A1A] lg:text-[20px] lg:text-black">{quote}</p>

      {/* Content */}
      <div className="flex items-center space-x-4 pt-[16.7px]">
        {/* Avatar */}
        <div className="relative h-[40px] w-[40px] flex-shrink-0 overflow-hidden rounded-full lg:h-[66.7px] lg:w-[66.7px]">
          {avatarSrc && <Image src={avatarSrc} alt={name || "Artist avatar"} fill className="object-cover" />}
        </div>

        {/* Artist info */}
        <div>
          {/* Artist name */}
          <Text className="self-stretch text-[14px] font-normal leading-[125%] text-[#1A1A1A] lg:text-[18px] lg:font-bold lg:text-black">
            {name}
          </Text>

          {/* Artist location */}
          <Text className="self-stretch text-[12px] font-normal leading-[125%] text-[#767676] lg:text-[16px]">
            {location}
          </Text>
        </div>
      </div>
    </Card>
  );
};

type TestimonialsSectionProps = {
  className?: string;
};

const TestimonialsSection = ({ className }: TestimonialsSectionProps) => {
  const [paused, setPaused] = useState(false);
  const style = useMemo<CSSProperties>(
    () => ({ "--marquee-play": paused ? "paused" : "running" } as CSSProperties),
    [paused],
  );

  return (
    <div className={className}>
      {/* Title */}
      <LandingPageSection className="!pb-0">
        <Heading
          as="h2"
          size="h2"
          tone="light"
          className="mx-auto text-center font-monument-grotes text-[24px] font-medium leading-[42px] lg:w-[700px] lg:flex-shrink-0 lg:text-[44px] lg:leading-[56px] lg:tracking-[-0.2px]"
        >
          Meet the Community Using Artium to Scale Their Success
        </Heading>
      </LandingPageSection>

      {/* Slide Artists */}
      <LandingPageSection className="mt-[30px] !max-w-full !px-0 !pt-0 lg:mt-[47px]">
        <div
          className="group relative overflow-hidden py-4"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <Marquee
            className="testimonials-marquee !p-0 [--gap:16px] lg:[--gap:25px]"
            pauseOnHover
            repeat={3}
            style={style}
          >
            {ARTIST_DATA.map((artist, idx) =>
              artist.type === "video" ? (
                <TestimonialVideoCard key={idx} {...artist} />
              ) : (
                <ArtistQuoteCard key={idx} {...artist} />
              )
            )}
          </Marquee>
          {/* Gradient fade edges */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-black to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-black to-transparent" />
        </div>
      </LandingPageSection>

      {/* CSS Animation */}
      <style jsx>{`
        :global(.testimonials-marquee) {
          --duration: 30s;
          --gap: 16px;
        }
        :global(.testimonials-marquee .animate-marquee) {
          animation: testimonials-marquee-horizontal var(--duration) linear infinite;
          animation-play-state: var(--marquee-play, running);
          will-change: transform;
        }
        :global(.testimonials-marquee:hover .animate-marquee) {
          animation-play-state: var(--marquee-play, paused);
        }
        @keyframes testimonials-marquee-horizontal {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(calc(-100% - var(--gap)));
          }
        }
      `}</style>
    </div>
  );
};

export default TestimonialsSection;
