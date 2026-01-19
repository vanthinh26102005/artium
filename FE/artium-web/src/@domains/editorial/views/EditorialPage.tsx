import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "@/components/SEO/Metadata";
import { EditorialHero } from "@domains/editorial/components/EditorialHero";
import { EditorialAllList } from "@domains/editorial/components/EditorialAllList";
import { EditorialLatestRail } from "@domains/editorial/components/EditorialLatestRail";
import { EDITORIAL_ITEMS } from "@domains/editorial/data/editorials";

/**
 * Editorial landing page.
 * Responsibilities:
 * - Choose a featured editorial (hero).
 */
export const EditorialPage = () => {
  const featured = useMemo(
    () => EDITORIAL_ITEMS.find((item) => item.featured) ?? EDITORIAL_ITEMS[0],
    []
  );
  const heroItems = useMemo(() => {
    const rest = EDITORIAL_ITEMS.filter((item) => item.id !== featured.id);
    return [featured, ...rest].slice(0, 5);
  }, [featured]);

  const latestItems = useMemo(() => {
    return [...EDITORIAL_ITEMS]
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      )
      .slice(0, 10);
  }, []);

  const popularItems = useMemo(() => {
    return EDITORIAL_ITEMS.filter((item) => item.id !== featured.id).slice(
      0,
      8
    );
  }, [featured.id]);

  const allItems = useMemo(() => {
    return EDITORIAL_ITEMS.filter((item) => item.id !== featured.id);
  }, [featured.id]);

  const [visibleCount, setVisibleCount] = useState(20);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const totalItems = allItems.length;

  const visibleAllItems = useMemo(
    () => allItems.slice(0, visibleCount),
    [allItems, visibleCount]
  );

  const canLoadMore = visibleCount < totalItems;

  const handleLoadMore = useCallback(() => {
    if (!canLoadMore) return;
    setIsLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 20, totalItems));
      setIsLoadingMore(false);
    }, 300);
  }, [canLoadMore, totalItems]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !canLoadMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            handleLoadMore();
          }
        });
      },
      {
        root: null,
        rootMargin: "0px",
        threshold: 1.0,
      }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [canLoadMore, handleLoadMore]);

  return (
    <>
      <Metadata
        title="Editorial | Artium"
        description="Artium editorials on market moves, galleries, and studio visits."
      />

      <div className="pb-12 lg:pb-16">
        <div className="relative left-1/2 right-1/2 w-screen -translate-x-1/2 -mt-20">
          <EditorialHero items={heroItems} />
        </div>

        <div className="mt-10 space-y-10">
          <EditorialLatestRail items={latestItems} title="Latest" />
          <EditorialLatestRail items={popularItems} title="Popular" />
          <EditorialAllList items={visibleAllItems} title="All Articles" />
          <div
            ref={loadMoreRef}
            className="px-6 pb-6 text-sm font-semibold text-slate-600 sm:px-10 lg:px-14"
          >
            {isLoadingMore && canLoadMore ? (
              "Loading more..."
            ) : !canLoadMore ? (
              <div className="py-8 text-center text-slate-500">
                You&apos;ve reached the end
              </div>
            ) : null}
          </div>
          <div className="mx-auto flex h-[285px] max-w-[1506px] flex-col overflow-hidden rounded-2xl bg-slate-50 sm:flex-row">
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center sm:px-10 lg:px-12 lg:items-start lg:text-left">
              <h3 className="text-2xl font-semibold text-slate-900">
                Discover art tailored to your taste
              </h3>
              <p className="max-w-md text-sm text-slate-600">
                Browse curated works from emerging and established creators. Save what you love
                and build a collection that feels personal.
              </p>
              <Link
                href="/discover"
                className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Browse
              </Link>
            </div>
            <div className="relative flex-1 overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1465311440653-ba9b1d9b0f66?auto=format&fit=crop&w=1600&q=80"
                alt="Colorful artwork"
                fill
                sizes="(max-width: 640px) 100vw, 850px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
