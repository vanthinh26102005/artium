import { SidebarLayout } from "@shared/components/layout/SidebarLayout";
import type { NextPageWithLayout } from "@shared/types/next";
import { Metadata } from "@/components/SEO/Metadata";

const MessagesPage: NextPageWithLayout = () => {
  return (
    <>
      <Metadata title="Messages | Artium" />
      <div className="py-12">
        <h1 className="text-3xl font-semibold text-slate-900">Messages</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Your latest collector conversations will appear here.
        </p>
      </div>
    </>
  );
};

MessagesPage.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>;

export default MessagesPage;
