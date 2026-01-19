import Image from "next/image";
import { cn } from "@shared/lib/utils";
import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";

const PARTNERS = [
  { avatar: "/images/homepage/advisors/Paul.webp", name: "Paul D. Henderson", jobTitle: "Legal & Political Analyst" },
  { avatar: "/images/landing-pages/about/advisors/tom.png", name: "Tom Tandio", jobTitle: "Art Jakarta Founder" },
  { avatar: "/images/landing-pages/about/advisors/carrie.png", name: "Carrie Schwab", jobTitle: "Corporate Director" },
  { avatar: "/images/landing-pages/about/advisors/daisuke.png", name: "Daisuke Miyatsu", jobTitle: "Avant-Garde Collector" },
  { avatar: "/images/landing-pages/about/advisors/susan.png", name: "Susan Washington", jobTitle: "Artist Ambassador" },
  { avatar: "/images/landing-pages/about/advisors/paris.png", name: "Paris Hilton", jobTitle: "Pop Culture Icon" },
];

const INVESTORS = [
  { name: "AngelList", avatar: "/images/landing-pages/about/backed-by/angellist.png" },
  { name: "11:11 Media", avatar: "/images/landing-pages/about/backed-by/media.png" },
  { name: "Courtside Ventures", avatar: "/images/landing-pages/about/backed-by/courtside.png" },
  { name: "Alumni Ventures", avatar: "/images/landing-pages/about/backed-by/alumni-ventures.png" },
  { name: "BDMI", avatar: "/images/landing-pages/about/backed-by/bdmi.png" },
  { name: "Slauson Co", avatar: "/images/landing-pages/about/backed-by/slauson-co.png" },
];

type BackedByProps = {
  className?: string;
};

const PartnersSection = ({ className }: BackedByProps) => {
  return (
    <div className={cn("bg-white text-black", className)}>
      <LandingPageSection>
        <Heading
          size="h1"
          className="mx-auto text-center text-[32px] leading-none text-black lg:max-w-[640px] lg:text-[60px]"
        >
          Our Partners, Advisors, and Investors
        </Heading>
        <Text className="mx-auto mt-3 max-w-[700px] text-center text-black/70 lg:mt-5 lg:text-xl">
          Backed by visionaries like Paris Hilton and the venture capitalists behind StockX.
        </Text>

        <div className="mt-10 flex flex-row flex-wrap justify-center gap-y-8">
          {PARTNERS.map(({ name, jobTitle, avatar }) => (
            <div key={name} className="w-1/2 px-2 text-center lg:w-1/6">
              <div className="relative mx-auto h-[160px] w-[160px] overflow-hidden rounded-full shadow-lg lg:h-[200px] lg:w-[200px]">
                <Image src={avatar} alt={name} fill className="object-cover" />
              </div>
              <Heading as="h3" size="h3" className="mt-3 text-lg text-black">
                {name}
              </Heading>
              <Text className="text-sm text-[#8E8E93]">{jobTitle}</Text>
            </div>
          ))}
        </div>

        <Heading
          size="h1"
          className="mx-auto mt-12 text-center text-[32px] leading-none text-black lg:mt-20 lg:text-[60px]"
        >
          We are backed by
        </Heading>

        <div className="mt-8 flex flex-row flex-wrap items-center justify-center gap-6 lg:gap-10">
          {INVESTORS.map(({ name, avatar }) => (
            <div key={name} className="flex h-[80px] w-[180px] items-center justify-center">
              <Image src={avatar} alt={name} width={180} height={80} className="h-full w-auto object-contain" />
            </div>
          ))}
        </div>
      </LandingPageSection>
    </div>
  );
};

export default PartnersSection;
