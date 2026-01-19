import { Card, CardContent } from "@shared/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@shared/components/ui/carousel";
import { cn } from "@shared/lib/utils";
import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";

const FEATURES = [
  {
    title: "Portfolio",
    description:
      "Create a professional portfolio, display your artwork for sale, and collect subscribers for newsletters.",
    bullets: ["Custom domains and landing pages", "Collections, tags, and inventory control", "SEO-ready pages"],
  },
  {
    title: "Sell Anywhere",
    description: "Invoices, Tap-to-Pay, and certificates of authenticity built into one workflow.",
    bullets: ["Send invoices in seconds", "Collect payments securely", "Track payouts and receipts"],
  },
  {
    title: "Operate Smoothly",
    description: "Manage your pipeline across fairs, studios, and online channels without the busywork.",
    bullets: ["Smart lead capture", "Client notes and follow-ups", "Shipping + fulfillment helpers"],
  },
];

type FeaturesSectionProps = {
  className?: string;
};

const FeaturesSection = ({ className }: FeaturesSectionProps) => {
  return (
    <LandingPageSection
      className={cn(
        "rounded-[32px] bg-gradient-to-br from-[#f5d7ff] via-[#ffe6f3] to-[#d8e9ff] text-black shadow-[0_40px_120px_-60px_rgba(255,255,255,0.8)]",
        className,
      )}
    >
      <div className="flex flex-col gap-6 text-center">
        <Heading
          size="h1"
          className="mx-auto text-[28px] leading-tight text-black lg:max-w-3xl lg:text-[56px]"
        >
          The Only Art Tools You'll Need
        </Heading>
        <Text className="mx-auto max-w-3xl text-base text-black/80 lg:text-xl">
          <span className="font-semibold text-black">You don't have to do it alone</span> — we help you showcase, sell,
          and grow your audience effortlessly.
        </Text>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div className="space-y-5">
          {FEATURES.map((feature) => (
            <Card
              key={feature.title}
              className="border border-black/5 bg-white/70 text-left shadow-lg backdrop-blur"
            >
              <CardContent className="space-y-3 p-5 lg:p-6">
                <Heading as="h3" size="h3" className="text-black">
                  {feature.title}
                </Heading>
                <Text className="text-sm text-black/80 lg:text-base">{feature.description}</Text>
                <ul className="space-y-2 text-sm text-black/75 lg:text-base">
                  {feature.bullets.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 rounded-full bg-black" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="relative">
          <Carousel
            opts={{
              loop: true,
              align: "start",
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-3">
              {FEATURES.map((feature, index) => (
                <CarouselItem key={feature.title} className="pl-3">
                  <Card className="overflow-hidden border border-black/5 bg-white/80 shadow-2xl backdrop-blur">
                    <CardContent className="space-y-4 p-6">
                      <div className="h-[220px] rounded-2xl bg-gradient-to-br from-slate-900 via-slate-700 to-slate-900 text-white lg:h-[320px]">
                        <div className="flex h-full items-center justify-center text-center text-lg font-semibold lg:text-2xl">
                          {feature.title} Preview {index + 1}
                        </div>
                      </div>
                      <Text className="text-sm text-black/80 lg:text-base">{feature.description}</Text>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>

            <CarouselPrevious className="text-black hover:bg-white" />
            <CarouselNext className="text-black hover:bg-white" />
          </Carousel>
        </div>
      </div>
    </LandingPageSection>
  );
};

export default FeaturesSection;
