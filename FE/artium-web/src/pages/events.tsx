import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";
import { Metadata } from "@/components/SEO/Metadata";

const EventsPage: NextPageWithLayout = () => {
  return (
    <>
      <Metadata title="Events | Artium" />
      <div className="py-12">
        <h1 className="text-3xl font-semibold text-slate-900">Events</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Manage upcoming drops, meetups, and live showcases.
        </p>
      </div>
    </>
  );
};

EventsPage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default EventsPage;
