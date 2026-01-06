import { DiscoverPage } from "@domains/discover/views/DiscoverPage";
import { MarketingLayout } from "@shared/components/layout/MarketingLayout";
import type { NextPageWithLayout } from "@shared/types/next";

const DiscoverRoute: NextPageWithLayout = () => {
  return <DiscoverPage />;
};

DiscoverRoute.getLayout = (page) => <MarketingLayout>{page}</MarketingLayout>;

export default DiscoverRoute;
