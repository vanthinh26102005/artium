import { useEffect } from "react";
import { useRouter } from "next/router";
import { Metadata } from "@/components/SEO/Metadata";
import { DiscoverTabs } from "@domains/discover/components/DiscoverTabs";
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

  return (
    <>
      <Metadata title="Discover | Artium" />
      <div className="-mx-6 -my-8 bg-white pb-[100px] pt-[80px] sm:-mx-8 lg:-mx-12">
        <div className="container !px-0">
          <div className="px-6 sm:px-4 lg:px-6">
            <DiscoverTabs
              activeTabKey={activeTabKey}
              onTabChange={handleTabChange}
            />
            <section className="mt-10">
              <h2 className="text-xl font-semibold text-slate-900">
                {activeTab.label}
              </h2>
              <div className="mt-4 h-[400px] w-full rounded-2xl border border-slate-200 bg-slate-100" />
            </section>
          </div>
        </div>
      </div>
    </>
  );
};
