import React, { ReactNode } from "react";
import { SiteFooter } from "@shared/components/layout/SiteFooter";
import { SiteHeader } from "@shared/components/layout/SiteHeader";

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="flex-1 w-full">
        <div className="w-full px-6 sm:px-8 lg:px-12 py-8">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
};
