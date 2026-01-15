import { useMemo } from "react";
import { Metadata } from "@/components/SEO/Metadata";
import { EditorialHero } from "@domains/editorial/components/EditorialHero";
import { EditorialAllList } from "@domains/editorial/components/EditorialAllList";
import { EditorialLatestRail } from "@domains/editorial/components/EditorialLatestRail";
import {
  EDITORIAL_ITEMS,
} from "@domains/editorial/data/editorials";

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
    return [...EDITORIAL_ITEMS].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  }, []);

  const popularItems = useMemo(() => {
    return EDITORIAL_ITEMS.filter((item) => item.id !== featured.id).slice(0, 8);
  }, [featured.id]);

  const allItems = useMemo(() => {
    return EDITORIAL_ITEMS.filter((item) => item.id !== featured.id);
  }, [featured.id]);

  return (
    <>
      <Metadata
        title="Editorial | Artium"
        description="Artium editorials on market moves, galleries, and studio visits."
      />

      <div className="pb-12 lg:pb-16">
        <div className="relative left-1/2 right-1/2 w-screen -translate-x-1/2">
          <EditorialHero items={heroItems} />
        </div>

        <div className="mt-10 space-y-10">
          <EditorialLatestRail items={latestItems} title="Latest" />
          <EditorialLatestRail items={popularItems} title="Popular" />
          <EditorialAllList items={allItems} title="All Articles" />
        </div>
      </div>
    </>
  );
};
