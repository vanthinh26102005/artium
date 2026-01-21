import Link from "next/link";
import Image from "next/image";
import { Button } from "@shared/components/ui/button";
import { Card, CardContent } from "@shared/components/ui/card";
import { cn } from "@shared/lib/utils";
import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";

// Type for Journey Card
type JourneyCardProps = {
  className?: string;
  title: string;
  imageSrc: string;
  href: string;
  cta?: string;
};

// Journey Card Component - tách riêng để dễ tái sử dụng
const JourneyCard = ({ className, title, imageSrc, href, cta = "Learn More" }: JourneyCardProps) => {
  return (
    <Card
      className={cn(
        "w-full space-y-[20px] rounded-[15px] bg-white p-4 text-black lg:w-[630px] lg:space-y-6 lg:rounded-[20px] lg:p-[20px]",
        className
      )}
    >
      {/* Image */}
      <div className="relative h-[200px] w-full flex-shrink-0 self-stretch overflow-hidden rounded-[8px] lg:h-[400px]">
        <Image src={imageSrc} alt={title} fill priority className="object-cover" />
      </div>

      {/* Content: title and button */}
      <CardContent className="flex items-center justify-between gap-3 !p-0">
        {/* Title */}
        <Heading
          as="h3"
          size="h3"
          className="font-inter text-[18px] font-semibold leading-[120%] text-black lg:text-[40px] lg:font-medium lg:leading-[36px] lg:tracking-[-0.4px]"
        >
          {title}
        </Heading>

        {/* Learn More Button */}
        <Button
          asChild
          size="lg"
          className="h-[38px] min-w-[100px] rounded-[32px] bg-[#0F6BFF] px-4 text-[12px] leading-[14px] text-white hover:bg-[#0d5edc] lg:h-[48px] lg:min-w-[151px] lg:px-6 lg:text-[20px] lg:leading-[18px]"
        >
          <Link href={href} className="block flex-shrink-0">
            {cta}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

// Journey Items Data
const JOURNEY_ITEMS: JourneyCardProps[] = [
  {
    title: "For Artists",
    imageSrc: "/images/homepage-v2/platform-player/artist-3.jpg",
    href: "/discover?tab=profiles",
    cta: "Learn More",
  },
  {
    title: "For Galleries",
    imageSrc: "/images/homepage-v2/platform-player/gallery.jpg",
    href: "/editorial",
    cta: "Learn More",
  },
];

type JourneySectionProps = {
  className?: string;
};

const JourneySection = ({ className }: JourneySectionProps) => {
  return (
    <LandingPageSection className={cn("space-y-[24px] lg:space-y-[30px]", className)}>
      {/* Title */}
      <Heading
        as="h2"
        size="h2"
        tone="light"
        className="text-center text-[24px] font-medium leading-[130%] tracking-[-1.4px] lg:!text-[70px] lg:leading-none"
      >
        <span className="inline lg:block">Designed for Every</span>{" "}
        <span className="inline lg:block">Stage of the Art Journey</span>
      </Heading>

      {/* Subtitle */}
      <Text className="!mt-2 text-center text-[14px] leading-[16px] text-white/80 lg:!mt-[30px] lg:text-[24px] lg:leading-[130%]">
        No matter your role in the art world,{" "}
        <span className="font-bold">
          Artium brings <br className="hidden lg:inline" /> everything you need into one seamless platform.
        </span>
      </Text>

      {/* Journey Cards */}
      <div className="flex flex-col items-start justify-center gap-6 self-stretch lg:flex-row">
        {JOURNEY_ITEMS.map((item) => (
          <JourneyCard
            key={item.title}
            title={item.title}
            imageSrc={item.imageSrc}
            href={item.href}
            cta={item.cta}
          />
        ))}
      </div>
    </LandingPageSection>
  );
};

export default JourneySection;
