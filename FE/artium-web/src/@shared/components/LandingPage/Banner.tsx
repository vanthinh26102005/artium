import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useMemo } from "react";
import { Button } from "@shared/components/ui/button";
import { cn } from "@shared/lib/utils";
import type { Engine, ISourceOptions } from "tsparticles-engine";
import { loadSlim } from "tsparticles-slim";

import LandingPageSection from "./LandingPageSection";
import { Heading, Text } from "./typography";

const Particles = dynamic(() => import("react-tsparticles").then((mod) => mod.default), {
  ssr: false,
});

type BannerProps = {
  className?: string;
};

const HeroParticles = () => {
  const particlesInit = useCallback(async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  const options = useMemo<ISourceOptions>(
    () => ({
      fullScreen: { enable: false },
      background: { color: "transparent" },
      fpsLimit: 60,
      detectRetina: true,
      interactivity: {
        detectsOn: "window",
        events: {
          onHover: {
            enable: true,
            mode: ["grab", "repulse"],
          },
          onClick: { enable: false, mode: [] },
          resize: true,
        },
        modes: {
          grab: { distance: 140, links: { opacity: 0.16 } },
          repulse: { distance: 90, duration: 0.35 },
        },
      },
      particles: {
        color: {
          value: ["#ffffff", "#38bdf8", "#a855f7", "#fbbf24"],
        },
        links: {
          enable: true,
          distance: 130,
          opacity: 0.22,
          width: 1.1,
          color: "#ffffff",
        },
        move: {
          direction: "bottom",
          enable: true,
          speed: 0.6,
          straight: false,
          outModes: { default: "out" },
        },
        number: {
          value: 75,
          density: { enable: true, area: 900 },
        },
        opacity: {
          value: { min: 0.35, max: 0.75 },
        },
        shape: { type: "circle" },
        size: { value: { min: 1.3, max: 3.4 } },
      },
    }),
    [],
  );

  return (
    <Particles
      id="landing-hero-particles"
      init={particlesInit}
      options={options}
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
};

const Banner = ({ className }: BannerProps) => {
  return (
    <section className={cn("relative isolate w-full overflow-hidden bg-black", className)}>
      <HeroParticles />

      <LandingPageSection className="relative z-10 pt-16 lg:pt-24">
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
                asChild
                size="lg"
                variant="secondary"
                className="rounded-full bg-white text-black hover:bg-white/90"
              >
                <Link href="/discover">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      </LandingPageSection>
    </section>
  );
};

export default Banner;
