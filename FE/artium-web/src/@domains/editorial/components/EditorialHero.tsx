import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { EditorialItem } from "@domains/editorial/data/editorials";

type EditorialHeroProps = {
  items: EditorialItem[];
};

const formatPublishedDate = (value: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));

export const EditorialHero = ({ items }: EditorialHeroProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = useMemo(() => (items.length > 0 ? items : []), [items]);
  const activeItem = slides[activeIndex] ?? slides[0];
  const formattedDate = activeItem
    ? formatPublishedDate(activeItem.publishedAt)
    : "";

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 7000);

    return () => {
      window.clearInterval(timer);
    };
  }, [slides.length]);

  if (!activeItem) {
    return null;
  }

  return (
    <section className="relative isolate h-[970px] w-full overflow-hidden rounded-none bg-black shadow-[0_16px_48px_rgba(15,23,42,0.25)]">
      <img
        src={activeItem.imageUrl}
        alt={activeItem.title}
        className="absolute inset-0 h-full w-full object-cover"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />

      <div className="absolute inset-0 flex flex-col justify-end px-6 pb-10 sm:px-10 lg:px-14">
        <div className="inline-flex w-fit items-center rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold leading-tight uppercase tracking-[0.14em] text-white backdrop-blur">
          {activeItem.category}
        </div>

        <div className="mt-4 space-y-3">
          <h1 className="max-w-4xl text-[30px] font-semibold leading-none text-white sm:text-[34px] lg:text-[38px]">
            {activeItem.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-white/90">
            <span className="line-clamp-1 text-[20px] font-normal leading-tight text-white">
              by {activeItem.author}
            </span>
            <span className="h-1 w-1 rounded-full bg-white/60" />
            <span className="text-[15px] font-medium">{formattedDate}</span>
            <span className="h-1 w-1 rounded-full bg-white/60" />
            <span className="inline-flex items-center gap-2 text-[15px] font-medium">
              <Clock className="h-4 w-4" />
              {activeItem.readTime}
            </span>
          </div>

          <Link
            href={`/editorial/${activeItem.id}`}
            className="inline-flex w-fit rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            Read story
          </Link>
        </div>
      </div>

      {slides.length > 1 ? (
        <>
          <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => setActiveIndex(index)}
                className={`h-2.5 rounded-full transition ${
                  index === activeIndex
                    ? "w-6 bg-white"
                    : "w-2.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>

          <div className="absolute inset-y-0 left-4 flex items-center text-white sm:left-6 lg:left-8">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setActiveIndex((prev) =>
                  prev === 0 ? slides.length - 1 : prev - 1
                )
              }
              className="inline-flex h-20 w-20 items-center justify-center text-white transition hover:scale-105"
            >
              <ChevronLeft
                className="h-16 w-16 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
                strokeWidth={1.4}
              />
            </button>
          </div>
          <div className="absolute inset-y-0 right-4 flex items-center text-white sm:right-6 lg:right-8">
            <button
              type="button"
              aria-label="Next slide"
              onClick={() =>
                setActiveIndex((prev) => (prev + 1) % slides.length)
              }
              className="inline-flex h-20 w-20 items-center justify-center text-white transition hover:scale-105"
            >
              <ChevronRight
                className="h-16 w-16 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
                strokeWidth={1.4}
              />
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
};
