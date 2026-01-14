import { useEffect, useMemo, useState } from "react";
import { Clock } from "lucide-react";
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
    <section className="relative isolate min-h-screen w-full overflow-hidden rounded-none bg-black shadow-[0_16px_48px_rgba(15,23,42,0.25)] lg:rounded-3xl">
      <img
        src={activeItem.imageUrl}
        alt={activeItem.title}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />

      <div className="absolute inset-0 flex flex-col justify-end px-6 pb-10 sm:px-10 lg:px-14">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur">
          {activeItem.category}
        </div>

        <div className="mt-4 space-y-3">
          <h1 className="max-w-4xl text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
            {activeItem.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-white/90">
            <span>by {activeItem.author}</span>
            <span className="h-1 w-1 rounded-full bg-white/60" />
            <span>{formattedDate}</span>
            <span className="h-1 w-1 rounded-full bg-white/60" />
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {activeItem.readTime}
            </span>
          </div>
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

          <div className="absolute left-4 top-1/2 flex -translate-y-1/2 flex-col gap-3 text-white sm:left-6 lg:left-8">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setActiveIndex((prev) =>
                  prev === 0 ? slides.length - 1 : prev - 1
                )
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/50 backdrop-blur transition hover:bg-black/70"
            >
              ‹
            </button>
          </div>
          <div className="absolute right-4 top-1/2 flex -translate-y-1/2 flex-col gap-3 text-white sm:right-6 lg:right-8">
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/50 backdrop-blur transition hover:bg-black/70"
            >
              ›
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
};
