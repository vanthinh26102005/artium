import { Button } from "@shared/components/ui/button";
import { cn } from "@shared/lib/utils";
import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";

type BannerProps = {
  className?: string;
};

const Banner = ({ className }: BannerProps) => {
  return (
    <LandingPageSection className={cn("pt-16 lg:pt-24", className)}>
      <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <Heading
          size="h1"
          tone="light"
          className="text-[40px] leading-none lg:w-[60%] lg:text-[72px] xl:text-[92px]"
        >
          Discover art.
          <br />
          Manage your business.
          <br />
          All in one platform.
        </Heading>

        <div className="flex flex-col gap-6 lg:w-[34%]">
          <Text className="text-sm text-white/80 lg:text-lg xl:text-xl">
            Connect with collectors through AI-powered discovery while running your
            gallery or artist studio with professional tools for inventory, payments,
            website hosting, emails, and client management.
          </Text>

          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              variant="secondary"
              className="rounded-full bg-white text-black hover:bg-white/90"
            >
              Get Started
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-0"
            >
              Book a Demo
            </Button>
          </div>
        </div>
      </div>
    </LandingPageSection>
  );
};

export default Banner;
