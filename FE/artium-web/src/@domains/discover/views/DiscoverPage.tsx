import { useEffect } from "react";
import { useRouter } from "next/router";
import { Metadata } from "@/components/SEO/Metadata";
import { ArtworksGrid } from "@domains/discover/components/artworks/ArtworksGrid";
import { DiscoverTabs } from "@domains/discover/components/DiscoverTabs";
import { DiscoverToolbar } from "@domains/discover/components/DiscoverToolbar";
import { EventsGrid } from "@domains/discover/components/events/EventsGrid";
import { InspireGrid } from "@domains/discover/components/inspire/InspireGrid";
import { MomentsGrid } from "@domains/discover/components/moments/MomentsGrid";
import { NearbySection } from "@domains/discover/components/nearby/NearbySection";
import { ProfilesGrid } from "@domains/discover/components/profiles/ProfilesGrid";
import dynamic from "next/dynamic";
import {
  DISCOVER_TABS,
  type DiscoverTabKey,
} from "@domains/discover/constants/discoverTabs";
import { useDiscoverState } from "@domains/discover/state/useDiscoverState";

const TopPicksMasonry = dynamic(
  () =>
    import("@domains/discover/components/topPicks/TopPicksMasonry").then(
      (mod) => mod.TopPicksMasonry,
    ),
  { ssr: false },
);

const DEFAULT_TAB_KEY = DISCOVER_TABS[0].key;

const isValidTabKey = (value: string): value is DiscoverTabKey =>
  DISCOVER_TABS.some((tab) => tab.key === value);

export const DiscoverPage = () => {
  const router = useRouter();
  const tabParam = typeof router.query.tab === "string" ? router.query.tab : "";
  const activeTabKey = isValidTabKey(tabParam) ? tabParam : DEFAULT_TAB_KEY;
  const activeTab =
    DISCOVER_TABS.find((tab) => tab.key === activeTabKey) ?? DISCOVER_TABS[0];
  const {
    searchQuery,
    setSearchQuery,
    isImageSearch,
    setIsImageSearch,
    openFilters,
    setOpenFilters,
  } = useDiscoverState();

  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    if (isValidTabKey(tabParam)) {
      return;
    }

    void router.replace(
      {
        pathname: router.pathname,
        query: { ...router.query, tab: DEFAULT_TAB_KEY },
      },
      undefined,
      { shallow: true, scroll: false },
    );
  }, [router.isReady, router.pathname, router.query, tabParam]);

  const handleTabChange = (nextTab: DiscoverTabKey) => {
    if (nextTab === activeTabKey) {
      return;
    }

    void router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, tab: nextTab },
      },
      undefined,
      { shallow: true, scroll: false },
    );
  };

  const handleToggleFilterPanel = () => {
    setOpenFilters((prev) => !prev);
  };

  return (
    <>
      <Metadata title="Discover | Artium" />
      <div className="w-full bg-white pb-25 pt-4">
        <div className="grid grid-cols-1 gap-4 py-3 xl:grid-cols-[1fr_auto] xl:items-center">
          <DiscoverTabs
            activeTabKey={activeTabKey}
            onTabChange={handleTabChange}
          />
          <DiscoverToolbar
            activeTabKey={activeTabKey}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            isImageSearch={isImageSearch}
            onToggleImageSearch={() => setIsImageSearch((prev) => !prev)}
            openFilters={openFilters}
            onToggleFilters={handleToggleFilterPanel}
          />
        </div>
        {activeTabKey === "top-picks" ? (
          <TopPicksMasonry />
        ) : null}
        {activeTabKey === "artworks" ? (
          <ArtworksGrid
            isImageSearch={isImageSearch}
            onExitImageSearch={() => setIsImageSearch(false)}
          />
        ) : null}
        {activeTabKey === "profiles" ? <ProfilesGrid /> : null}
        {activeTabKey === "moments" ? <MomentsGrid /> : null}
        {activeTabKey === "nearby" ? <NearbySection /> : null}
        {activeTabKey === "events" ? <EventsGrid /> : null}
        {activeTabKey === "get-inspired" ? <InspireGrid /> : null}
        {activeTabKey !== "top-picks" &&
        activeTabKey !== "artworks" &&
        activeTabKey !== "profiles" &&
        activeTabKey !== "moments" &&
        activeTabKey !== "nearby" &&
        activeTabKey !== "events" &&
        activeTabKey !== "get-inspired" ? (
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900">
              {activeTab.label}
            </h2>
            <div className="mt-4 h-100 w-full rounded-2xl border border-slate-200 bg-slate-100" />
          </section>
        ) : null}
      </div>
    </>
  );
};
