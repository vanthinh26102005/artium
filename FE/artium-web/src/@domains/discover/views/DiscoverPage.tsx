import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Metadata } from "@/components/SEO/Metadata";
import { DiscoverTabs } from "@domains/discover/components/DiscoverTabs";
import { DiscoverToolbar } from "@domains/discover/components/DiscoverToolbar";
import {
  DISCOVER_TABS,
  type DiscoverTabKey,
} from "@domains/discover/constants/discoverTabs";

const DEFAULT_TAB_KEY = DISCOVER_TABS[0].key;

const isValidTabKey = (value: string): value is DiscoverTabKey =>
  DISCOVER_TABS.some((tab) => tab.key === value);

export const DiscoverPage = () => {
  const router = useRouter();
  const tabParam = typeof router.query.tab === "string" ? router.query.tab : "";
  const activeTabKey = isValidTabKey(tabParam) ? tabParam : DEFAULT_TAB_KEY;
  const activeTab =
    DISCOVER_TABS.find((tab) => tab.key === activeTabKey) ?? DISCOVER_TABS[0];
  const [searchQuery, setSearchQuery] = useState("");
  const [isImageSearch, setIsImageSearch] = useState(false);
  const [openFilterPanel, setOpenFilterPanel] = useState(false);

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

  const handleToggleImageSearch = () => {
    setIsImageSearch((prev) => !prev);
    setOpenFilterPanel(false);
  };

  const handleToggleFilterPanel = () => {
    setOpenFilterPanel((prev) => !prev);
  };

  return (
    <>
      <Metadata title="Discover | Artium" />
      <div className="w-full bg-white pb-[100px] pt-4">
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
            onToggleImageSearch={handleToggleImageSearch}
            openFilterPanel={openFilterPanel}
            onToggleFilterPanel={handleToggleFilterPanel}
          />
        </div>
        <section className="mt-8">
          <h2 className="text-xl font-semibold text-slate-900">
            {activeTab.label}
          </h2>
          <div className="mt-4 h-[400px] w-full rounded-2xl border border-slate-200 bg-slate-100" />
        </section>
      </div>
    </>
  );
};
