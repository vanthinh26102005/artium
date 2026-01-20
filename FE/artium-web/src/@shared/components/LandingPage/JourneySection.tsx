import Link from "next/link";
import Image from "next/image";
import { Button } from "@shared/components/ui/button";
import { Card, CardContent } from "@shared/components/ui/card";
import { cn } from "@shared/lib/utils";
import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";

type JourneyCard = {
  title: string;
  imageSrc: string;
  href: string;
  cta?: string;
};

const JOURNEY_ITEMS: JourneyCard[] = [
  {
    title: "For Artists",
    imageSrc: "/images/homepage-v2/platform-player/for-artist.png",
    href: "/discover",
    cta: "Learn More",
  },
  {
    title: "For Galleries",
    imageSrc: "/images/homepage-v2/platform-player/for-advisor.png",
    href: "/pricing",
    cta: "Learn More",
  },
];

type JourneySectionProps = {
  className?: string;
};

const JourneySection = ({ className }: JourneySectionProps) => {
  return (
    <LandingPageSection className={cn("space-y-8 lg:space-y-10", className)}>
      <Heading
        as="h2"
        size="h2"
        tone="light"
        className="text-center text-[28px] font-semibold leading-[1.1] lg:text-[56px]"
      >
        Designed for Every Stage of the Art Journey
      </Heading>
      <Text className="mx-auto mt-2 max-w-2xl text-center text-white/80 lg:text-lg">
        No matter your role in the art world, Cohart brings everything you need into one seamless platform.
      </Text>

      <div className="flex flex-col items-start justify-center gap-6 self-stretch lg:flex-row">
        {JOURNEY_ITEMS.map((item) => (
          <Card
            key={item.title}
            className="w-full space-y-5 rounded-[16px] bg-white text-black shadow-xl lg:w-[48%] lg:space-y-6"
          >
            <div className="relative h-[220px] w-full overflow-hidden lg:h-[360px]">
              <Image src={item.imageSrc} alt={item.title} fill className="object-cover" />
            </div>

            <CardContent className="flex items-center justify-between gap-4 px-4 pb-5 pt-0 lg:px-6">
              <Heading as="h3" size="h3" className="text-black">
                {item.title}
              </Heading>
              <Link href={item.href} className="block">
                <Button
                  size="lg"
                  className="rounded-full bg-[#0F6BFF] text-white hover:bg-[#0d5edc]"
                >
                  {item.cta || "Learn More"}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </LandingPageSection>
  );
};

export default JourneySection;
