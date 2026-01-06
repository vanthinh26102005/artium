import React, { ReactNode } from "react";
import { SiteFooter } from "@shared/components/layout/SiteFooter";
import { SiteHeader } from "@shared/components/layout/SiteHeader";

interface MarketingLayoutProps {
  children: ReactNode;
}

export const MarketingLayout: React.FC<MarketingLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <SiteHeader />
      <main className="flex-1 w-full">
        <div className="mx-auto w-full max-w-[1920px] px-6 sm:px-8 lg:px-12">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
};
