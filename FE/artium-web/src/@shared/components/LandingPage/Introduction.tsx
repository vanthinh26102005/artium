import { cn } from "@shared/lib/utils";
import { useRef, useEffect } from "react";
import LandingPageSection from "./LandingPageSection";

type IntroductionProps = {
    className?: string;
};

const Introduction = ({ className }: IntroductionProps) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const videoElement = videoRef.current;
        if (!videoElement) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        videoElement.play().catch((error) => {
                            console.log("Autoplay prevented:", error);
                        });
                    } else {
                        videoElement.pause();
                    }
                });
            },
            {
                threshold: 0.5,
            }
        );

        observer.observe(videoElement);

        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <LandingPageSection className={cn("", className)}>
            <div className="relative overflow-hidden rounded-[20px]">
                {/* Video Player */}
                <video
                    ref={videoRef}
                    className="h-[172px] w-full object-cover md:h-[370px] lg:h-[755px]"
                    preload="metadata"
                    loop
                    muted
                    playsInline
                >
                    <source
                        src="/videos/homepage/v2/introduction/13633632-uhd_3840_2160_30fps.mp4"
                        type="video/mp4"
                    />
                    Your browser does not support the video tag.
                </video>
            </div>
        </LandingPageSection>
    );
};

export default Introduction;
