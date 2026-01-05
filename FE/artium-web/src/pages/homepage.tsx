import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";
import { Metadata } from "@/components/SEO/Metadata";

const HomePage: NextPageWithLayout = () => {
  return (
    <>
      <Metadata title="Home | Artium" />
      <div className="py-12">
        <h1 className="text-3xl font-semibold text-slate-900">Home</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          This is your creator dashboard overview. Quick stats and shortcuts will
          live here.
        </p>
      </div>
    </>
  );
};

HomePage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default HomePage;
